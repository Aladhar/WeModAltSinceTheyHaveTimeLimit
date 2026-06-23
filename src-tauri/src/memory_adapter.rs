//! Future per-game memory adapter interface.
//!
//! This file is intentionally not wired into the MVP commands. Do not expose a
//! generic arbitrary-address reader/writer in the UI. Add a game-specific plugin
//! only after verifying the game explicitly allows trainer-style modding.

#[allow(dead_code)]
pub enum MemoryActionError {
    DisabledInMvp,
    SafetyGateFailed(String),
}

#[allow(dead_code)]
pub trait MemoryAdapter {
    fn attach_allowed_process(&self, game_id: &str) -> Result<(), MemoryActionError>;
    fn apply_feature(&self, game_id: &str, feature_id: &str) -> Result<(), MemoryActionError>;
}

#[allow(dead_code)]
pub struct DisabledMemoryAdapter;

impl MemoryAdapter for DisabledMemoryAdapter {
    fn attach_allowed_process(&self, _game_id: &str) -> Result<(), MemoryActionError> {
        Err(MemoryActionError::DisabledInMvp)
    }

    fn apply_feature(&self, _game_id: &str, _feature_id: &str) -> Result<(), MemoryActionError> {
        Err(MemoryActionError::DisabledInMvp)
    }
}
