mod paths;
mod process;
mod safety;
mod simulated_state;

use paths::{backup_locations_impl, inspect_locations_impl, open_path_impl, LocationStatus, ResourceLocation};
use process::{detect_processes_impl, DetectedProcess};
use simulated_state::{read_state_impl, set_feature_impl};
use std::collections::BTreeMap;

#[tauri::command]
fn detect_processes(exe_names: Vec<String>) -> Result<Vec<DetectedProcess>, String> {
    safety::validate_exe_allowlist(&exe_names)?;
    detect_processes_impl(&exe_names)
}

#[tauri::command]
fn read_simulated_state(game_id: String) -> Result<BTreeMap<String, bool>, String> {
    safety::validate_game_id(&game_id)?;
    read_state_impl(&game_id)
}

#[tauri::command]
fn set_simulated_feature(
    game_id: String,
    feature_id: String,
    enabled: bool,
) -> Result<BTreeMap<String, bool>, String> {
    safety::validate_game_id(&game_id)?;
    safety::validate_feature_id(&feature_id)?;
    set_feature_impl(&game_id, &feature_id, enabled)
}

#[tauri::command]
fn inspect_locations(locations: Vec<ResourceLocation>) -> Result<Vec<LocationStatus>, String> {
    inspect_locations_impl(&locations)
}

#[tauri::command]
fn open_path(path: String) -> Result<(), String> {
    open_path_impl(&path)
}

#[tauri::command]
fn backup_locations(game_id: String, locations: Vec<ResourceLocation>) -> Result<String, String> {
    safety::validate_game_id(&game_id)?;
    backup_locations_impl(&game_id, &locations)
}

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            detect_processes,
            read_simulated_state,
            set_simulated_feature,
            inspect_locations,
            open_path,
            backup_locations
        ])
        .run(tauri::generate_context!())
        .expect("error while running ModBox Alan Wake");
}
