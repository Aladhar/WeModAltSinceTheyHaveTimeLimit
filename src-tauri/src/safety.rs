pub fn validate_game_id(game_id: &str) -> Result<(), String> {
    validate_slug(game_id, "game id")
}

pub fn validate_feature_id(feature_id: &str) -> Result<(), String> {
    validate_slug(feature_id, "feature id")
}

pub fn validate_exe_allowlist(exe_names: &[String]) -> Result<(), String> {
    if exe_names.is_empty() {
        return Err("No executable allowlist provided.".to_string());
    }

    if exe_names.len() > 16 {
        return Err("Executable allowlist is too large.".to_string());
    }

    for name in exe_names {
        if name.trim().is_empty() || name.len() > 80 {
            return Err("Invalid executable name in allowlist.".to_string());
        }

        let safe = name
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || matches!(c, '_' | '-' | '.' | ' '));

        if !safe {
            return Err(format!("Executable name contains unsafe characters: {name}"));
        }
    }

    Ok(())
}

fn validate_slug(value: &str, label: &str) -> Result<(), String> {
    if value.is_empty() || value.len() > 80 {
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
