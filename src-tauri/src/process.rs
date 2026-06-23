use serde::Serialize;
use std::collections::HashSet;
use std::process::Command;

#[derive(Debug, Clone, Serialize)]
pub struct DetectedProcess {
    pub pid: u32,
    pub name: String,
}

pub fn detect_processes_impl(exe_names: &[String]) -> Result<Vec<DetectedProcess>, String> {
    let allowed: HashSet<String> = exe_names.iter().map(|name| normalize(name)).collect();

    let all_processes = list_processes()?;
    let matches = all_processes
        .into_iter()
        .filter(|process| allowed.contains(&normalize(&process.name)))
        .collect();

    Ok(matches)
}

#[cfg(target_os = "windows")]
fn list_processes() -> Result<Vec<DetectedProcess>, String> {
    let output = Command::new("tasklist")
        .args(["/fo", "csv", "/nh"])
        .output()
        .map_err(|error| format!("Failed to run tasklist: {error}"))?;

    if !output.status.success() {
        return Err("tasklist failed.".to_string());
    }

    let stdout = String::from_utf8_lossy(&output.stdout);
    let mut processes = Vec::new();

    for line in stdout.lines() {
        let columns = parse_csv_line(line);
        if columns.len() < 2 {
            continue;
        }

        let name = columns[0].clone();
        let pid = columns[1].parse::<u32>().unwrap_or(0);
        if pid != 0 {
            processes.push(DetectedProcess { pid, name });
        }
    }

    Ok(processes)
}

#[cfg(not(target_os = "windows"))]
fn list_processes() -> Result<Vec<DetectedProcess>, String> {
    let output = Command::new("ps")
        .args(["-axo", "pid=,comm="])
        .output()
        .map_err(|error| format!("Failed to run ps: {error}"))?;

    if !output.status.success() {
        return Err("ps failed.".to_string());
    }

    let stdout = String::from_utf8_lossy(&output.stdout);
    let mut processes = Vec::new();

    for line in stdout.lines() {
        let trimmed = line.trim();
        if trimmed.is_empty() {
            continue;
        }

        let mut parts = trimmed.splitn(2, char::is_whitespace);
        let pid = parts.next().unwrap_or_default().parse::<u32>().unwrap_or(0);
        let name = parts.next().unwrap_or_default().trim().to_string();

        if pid != 0 && !name.is_empty() {
            let short_name = name
                .rsplit('/')
                .next()
                .unwrap_or(&name)
                .to_string();
            processes.push(DetectedProcess { pid, name: short_name });
        }
    }

    Ok(processes)
}

#[cfg(target_os = "windows")]
fn parse_csv_line(line: &str) -> Vec<String> {
    let mut values = Vec::new();
    let mut current = String::new();
    let mut in_quotes = false;

    for character in line.chars() {
        match character {
            '"' => in_quotes = !in_quotes,
            ',' if !in_quotes => {
                values.push(current.trim_matches('"').to_string());
                current.clear();
            }
            _ => current.push(character),
        }
    }

    if !current.is_empty() {
        values.push(current.trim_matches('"').to_string());
    }

    values
}

fn normalize(name: &str) -> String {
    name.trim().to_ascii_lowercase()
}
