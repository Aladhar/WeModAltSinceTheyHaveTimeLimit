use serde::{Deserialize, Serialize};
use std::env;
use std::ffi::OsString;
use std::fs;
use std::path::{Component, Path, PathBuf};
use std::process::Command;
use std::time::{SystemTime, UNIX_EPOCH};

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ResourceLocation {
    pub id: String,
    pub label: String,
    pub kind: String,
    pub path: String,
    pub description: String,
    #[serde(default)]
    pub backup_eligible: Option<bool>,
    #[serde(default)]
    pub open_allowed: Option<bool>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LocationMatch {
    pub path: String,
    pub exists: bool,
    pub is_dir: bool,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LocationStatus {
    pub id: String,
    pub label: String,
    pub kind: String,
    pub path: String,
    pub description: String,
    pub backup_eligible: Option<bool>,
    pub open_allowed: Option<bool>,
    pub matches: Vec<LocationMatch>,
    pub found: bool,
}

pub fn inspect_locations_impl(locations: &[ResourceLocation]) -> Result<Vec<LocationStatus>, String> {
    validate_locations(locations)?;

    let statuses = locations
        .iter()
        .map(|location| {
            let expanded = expand_tokens(&location.path);
            let candidate_paths = if expanded.contains('*') {
                expand_wildcard_path(Path::new(&expanded))
            } else {
                vec![PathBuf::from(expanded)]
            };

            let matches: Vec<LocationMatch> = candidate_paths
                .into_iter()
                .map(|candidate| {
                    let exists = candidate.exists();
                    let is_dir = candidate.is_dir();
                    LocationMatch {
                        path: candidate.to_string_lossy().to_string(),
                        exists,
                        is_dir,
                    }
                })
                .collect();

            let found = matches.iter().any(|candidate| candidate.exists);

            LocationStatus {
                id: location.id.clone(),
                label: location.label.clone(),
                kind: location.kind.clone(),
                path: location.path.clone(),
                description: location.description.clone(),
                backup_eligible: location.backup_eligible,
                open_allowed: location.open_allowed,
                matches,
                found,
            }
        })
        .collect();

    Ok(statuses)
}

pub fn open_path_impl(path: &str) -> Result<(), String> {
    let canonical = validate_existing_open_path(path)?;

    #[cfg(target_os = "windows")]
    let mut command = {
        let mut command = Command::new("explorer");
        command.arg(&canonical);
        command
    };

    #[cfg(target_os = "macos")]
    let mut command = {
        let mut command = Command::new("open");
        command.arg(&canonical);
        command
    };

    #[cfg(all(not(target_os = "macos"), not(target_os = "windows")))]
    let mut command = {
        let mut command = Command::new("xdg-open");
        command.arg(&canonical);
        command
    };

    command
        .spawn()
        .map_err(|error| format!("Failed to open path: {error}"))?;

    Ok(())
}

pub fn backup_locations_impl(game_id: &str, locations: &[ResourceLocation]) -> Result<String, String> {
    validate_slug(game_id, "game id")?;
    let statuses = inspect_locations_impl(locations)?;
    let found: Vec<(String, PathBuf)> = statuses
        .iter()
        .filter(|status| is_backup_eligible(status))
        .flat_map(|status| {
            status
                .matches
                .iter()
                .filter(|candidate| candidate.exists)
                .map(|candidate| (status.label.clone(), PathBuf::from(&candidate.path)))
        })
        .collect();

    if found.is_empty() {
        return Err("No existing backup-eligible Alan Wake save/config folders were found.".to_string());
    }

    let documents = documents_dir().ok_or_else(|| "Could not resolve your Documents folder.".to_string())?;
    let timestamp = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_err(|error| format!("System clock error: {error}"))?
        .as_secs();

    let backup_root = documents
        .join("ModBox Backups")
        .join(game_id)
        .join(timestamp.to_string());

    fs::create_dir_all(&backup_root)
        .map_err(|error| format!("Failed to create backup folder: {error}"))?;

    for (index, (label, source)) in found.into_iter().enumerate() {
        let canonical = validate_existing_backup_path(&source.to_string_lossy())?;
        let name = format!(
            "{:02}-{}-{}",
            index + 1,
            slugify(&label),
            canonical
                .file_name()
                .and_then(|name| name.to_str())
                .map(slugify)
                .filter(|name| !name.is_empty())
                .unwrap_or_else(|| "folder".to_string())
        );
        let destination = backup_root.join(name);
        copy_path(&canonical, &destination)?;
    }

    Ok(backup_root.to_string_lossy().to_string())
}

fn is_backup_eligible(status: &LocationStatus) -> bool {
    if status.backup_eligible == Some(false) {
        return false;
    }

    !matches!(status.kind.as_str(), "install")
}

fn validate_locations(locations: &[ResourceLocation]) -> Result<(), String> {
    if locations.len() > 64 {
        return Err("Too many locations in one request.".to_string());
    }

    for location in locations {
        validate_slug(&location.id, "location id")?;
        validate_short_text(&location.label, "location label")?;
        validate_short_text(&location.kind, "location kind")?;
        validate_short_text(&location.description, "location description")?;

        if location.path.is_empty() || location.path.len() > 800 {
            return Err("Invalid location path.".to_string());
        }

        if location.path.contains('\0') {
            return Err("Location path contains invalid characters.".to_string());
        }
    }

    Ok(())
}

fn validate_short_text(value: &str, label: &str) -> Result<(), String> {
    if value.trim().is_empty() || value.len() > 260 {
        return Err(format!("Invalid {label}."));
    }

    if value.contains('\0') {
        return Err(format!("Invalid {label}."));
    }

    Ok(())
}

fn validate_slug(value: &str, label: &str) -> Result<(), String> {
    if value.is_empty() || value.len() > 96 {
        return Err(format!("Invalid {label}."));
    }

    let safe = value
        .chars()
        .all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || matches!(c, '_' | '-'));

    if !safe {
        return Err(format!("Invalid {label}; use lowercase letters, numbers, _ or -."));
    }

    Ok(())
}

fn validate_existing_open_path(path: &str) -> Result<PathBuf, String> {
    let canonical = canonicalize_basic(path)?;

    if !starts_with_any(&canonical, safe_open_roots()) {
        return Err("For safety, ModBox only opens paths inside your profile, AppData, Program Files, ProgramData, Public, or Documents-style roots.".to_string());
    }

    Ok(canonical)
}

fn validate_existing_backup_path(path: &str) -> Result<PathBuf, String> {
    let canonical = canonicalize_basic(path)?;
    let home = home_dir().ok_or_else(|| "Could not resolve your home folder.".to_string())?;
    let home_canonical = fs::canonicalize(&home).unwrap_or(home);

    if !canonical.starts_with(&home_canonical) {
        return Err("For safety, ModBox only backs up save/config paths inside your user profile.".to_string());
    }

    Ok(canonical)
}

fn canonicalize_basic(path: &str) -> Result<PathBuf, String> {
    if path.trim().is_empty() || path.len() > 1000 || path.contains('\0') {
        return Err("Invalid path.".to_string());
    }

    fs::canonicalize(path).map_err(|error| format!("Path does not exist: {error}"))
}

fn starts_with_any(path: &Path, roots: Vec<PathBuf>) -> bool {
    roots
        .into_iter()
        .filter_map(|root| fs::canonicalize(root).ok())
        .any(|root| path.starts_with(root))
}

fn safe_open_roots() -> Vec<PathBuf> {
    let mut roots = Vec::new();
    for path in [
        home_dir(),
        documents_dir(),
        env_path("APPDATA"),
        env_path("LOCALAPPDATA"),
        env_path("PROGRAMFILES"),
        env_path("ProgramFiles(x86)"),
        env_path("PROGRAMDATA"),
        env_path("PUBLIC"),
    ]
    .into_iter()
    .flatten()
    {
        roots.push(path);
    }
    roots
}

fn expand_tokens(path: &str) -> String {
    let mut expanded = path.to_string();

    for (token, value) in [
        ("{home}", home_dir()),
        ("{documents}", documents_dir()),
        ("{appdata}", env_path("APPDATA")),
        ("{localappdata}", env_path("LOCALAPPDATA")),
        ("{userprofile}", env_path("USERPROFILE").or_else(home_dir)),
        ("{programfiles}", env_path("PROGRAMFILES")),
        ("{programfilesx86}", env_path("ProgramFiles(x86)").or_else(|| env_path("PROGRAMFILES"))),
        ("{programdata}", env_path("PROGRAMDATA")),
        ("{public}", env_path("PUBLIC")),
    ] {
        if let Some(value) = value {
            expanded = expanded.replace(token, &value.to_string_lossy());
        } else {
            expanded = expanded.replace(token, "__UNRESOLVED_ENV_TOKEN__");
        }
    }

    expanded
}

fn env_path(key: &str) -> Option<PathBuf> {
    env::var_os(key).map(PathBuf::from)
}

fn home_dir() -> Option<PathBuf> {
    env::var_os("HOME")
        .map(PathBuf::from)
        .or_else(|| env::var_os("USERPROFILE").map(PathBuf::from))
}

fn documents_dir() -> Option<PathBuf> {
    if let Some(user_profile) = env_path("USERPROFILE") {
        return Some(user_profile.join("Documents"));
    }
    home_dir().map(|home| home.join("Documents"))
}

fn expand_wildcard_path(pattern: &Path) -> Vec<PathBuf> {
    let components: Vec<OsString> = pattern
        .components()
        .filter_map(|component| match component {
            Component::Prefix(prefix) => Some(prefix.as_os_str().to_os_string()),
            Component::RootDir => Some(OsString::from(std::path::MAIN_SEPARATOR.to_string())),
            Component::CurDir => None,
            Component::ParentDir => None,
            Component::Normal(value) => Some(value.to_os_string()),
        })
        .collect();

    if components.is_empty() {
        return vec![];
    }

    let mut start = PathBuf::new();
    let mut index = 0;

    if components[0].to_string_lossy() == std::path::MAIN_SEPARATOR.to_string() {
        start.push(std::path::MAIN_SEPARATOR.to_string());
        index = 1;
    }

    #[cfg(target_os = "windows")]
    if components[0].to_string_lossy().ends_with(':') {
        start.push(components[0].clone());
        index = 1;
        if components.get(1).map(|c| c.to_string_lossy() == std::path::MAIN_SEPARATOR.to_string()).unwrap_or(false) {
            index = 2;
        }
    }

    let mut out = Vec::new();
    expand_wildcard_recurse(start, &components, index, &mut out);
    out
}

fn expand_wildcard_recurse(
    current: PathBuf,
    components: &[OsString],
    index: usize,
    out: &mut Vec<PathBuf>,
) {
    if index >= components.len() {
        out.push(current);
        return;
    }

    let component = components[index].to_string_lossy().to_string();
    if component.contains('*') {
        let Ok(entries) = fs::read_dir(&current) else {
            return;
        };

        for entry in entries.flatten() {
            let file_name = entry.file_name().to_string_lossy().to_string();
            if wildcard_match(&component, &file_name) {
                expand_wildcard_recurse(entry.path(), components, index + 1, out);
            }
        }
    } else {
        let mut next = current;
        next.push(&component);
        expand_wildcard_recurse(next, components, index + 1, out);
    }
}

fn wildcard_match(pattern: &str, value: &str) -> bool {
    if pattern == "*" {
        return true;
    }

    let parts: Vec<&str> = pattern.split('*').collect();
    let mut remainder = value;

    if let Some(first) = parts.first() {
        if !first.is_empty() {
            if !remainder.starts_with(first) {
                return false;
            }
            remainder = &remainder[first.len()..];
        }
    }

    for part in parts.iter().skip(1).take(parts.len().saturating_sub(2)) {
        if part.is_empty() {
            continue;
        }
        let Some(position) = remainder.find(part) else {
            return false;
        };
        remainder = &remainder[position + part.len()..];
    }

    if let Some(last) = parts.last() {
        if !last.is_empty() && !remainder.ends_with(last) {
            return false;
        }
    }

    true
}

fn copy_path(source: &Path, destination: &Path) -> Result<(), String> {
    if source.is_file() {
        if let Some(parent) = destination.parent() {
            fs::create_dir_all(parent)
                .map_err(|error| format!("Failed to create backup parent folder: {error}"))?;
        }
        fs::copy(source, destination).map_err(|error| format!("Failed to copy file: {error}"))?;
        return Ok(());
    }

    if source.is_dir() {
        copy_dir_all(source, destination)?;
        return Ok(());
    }

    Err("Backup source is not a regular file or folder.".to_string())
}

fn copy_dir_all(source: &Path, destination: &Path) -> Result<(), String> {
    fs::create_dir_all(destination).map_err(|error| format!("Failed to create folder: {error}"))?;

    for entry in fs::read_dir(source).map_err(|error| format!("Failed to read folder: {error}"))? {
        let entry = entry.map_err(|error| format!("Failed to read folder entry: {error}"))?;
        let file_type = entry
            .file_type()
            .map_err(|error| format!("Failed to read file type: {error}"))?;
        let destination_path = destination.join(entry.file_name());

        if file_type.is_symlink() {
            continue;
        }

        if file_type.is_dir() {
            copy_dir_all(&entry.path(), &destination_path)?;
        } else if file_type.is_file() {
            fs::copy(entry.path(), destination_path)
                .map_err(|error| format!("Failed to copy file: {error}"))?;
        }
    }

    Ok(())
}

fn slugify(value: &str) -> String {
    let mut output = String::new();
    let mut last_dash = false;

    for character in value.chars() {
        let next = if character.is_ascii_alphanumeric() {
            last_dash = false;
            Some(character.to_ascii_lowercase())
        } else if !last_dash {
            last_dash = true;
            Some('-')
        } else {
            None
        };

        if let Some(character) = next {
            output.push(character);
        }
    }

    output.trim_matches('-').to_string()
}
