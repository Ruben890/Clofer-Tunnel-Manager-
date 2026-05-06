use std::{collections::HashMap, process::Child, sync::Mutex};

#[derive(Default)]
pub struct AppState {
    pub children: Mutex<HashMap<String, Child>>,
}
