use std::collections::BTreeMap;
use std::fs;
use std::path::PathBuf;

pub fn read_state_impl(game_id: &str) -> Result<BTreeMap<String, bool>, String> {
    let path = state_path(game_id)?;
    if !path.exists() {
        return Ok(BTreeMap::new());
    }

    let raw = fs::read_to_string(&path)
        .map_err(|error| format!("Failed to read simulated state: {error}"))?;
    serde_json::from_str(&raw).map_err(|error| format!("Invalid simulated state JSON: {error}"))
}

pub fn set_feature_impl(
    game_id: &str,
    feature_id: &str,
    enabled: bool,
) -> Result<BTreeMap<String, bool>, String> {
    let mut state = read_state_impl(game_id)?;
    state.insert(feature_id.to_string(), enabled);

    let path = state_path(game_id)?;
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)
            .map_err(|error| format!("Failed to create state directory: {error}"))?;
    }

    let raw = serde_json::to_string_pretty(&state)
        .map_err(|error| format!("Failed to encode simulated state: {error}"))?;
    fs::write(&path, raw).map_err(|error| format!("Failed to write simulated state: {error}"))?;

    Ok(state)
}

fn state_path(game_id: &str) -> Result<PathBuf, String> {
    let mut path = std::env::current_dir()
        .map_err(|error| format!("Failed to get current directory: {error}"))?;
    path.push(".modbox-state");
    path.push(format!("{game_id}.json"));
    Ok(path)
}
