#![no_std]
use soroban_sdk::{contract, contractimpl, symbol_short, Env, Symbol, Val};

/// EventEmitter — emits structured events for Lumina CI validation.
/// Each function emits events with different topic counts to exercise
/// all XDR parsing branches in the indexer.
#[contract]
pub struct EventEmitter;

#[contractimpl]
impl EventEmitter {
    /// Emit a single-topic event.
    pub fn emit_one(env: Env, value: Val) {
        env.events().publish((symbol_short!("emit1"),), value);
    }

    /// Emit a two-topic event.
    pub fn emit_two(env: Env, topic_b: Symbol, value: Val) {
        env.events().publish((symbol_short!("emit2"), topic_b), value);
    }

    /// Emit a three-topic event.
    pub fn emit_three(env: Env, topic_b: Symbol, topic_c: Symbol, value: Val) {
        env.events()
            .publish((symbol_short!("emit3"), topic_b, topic_c), value);
    }

    /// Emit a batch of events — used to test high-throughput ingestion.
    pub fn emit_batch(env: Env, count: u32) {
        for i in 0..count {
            env.events()
                .publish((symbol_short!("batch"), i), i);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use soroban_sdk::{testutils::Events, Env};

    #[test]
    fn test_emit_one() {
        let env = Env::default();
        let cid = env.register_contract(None, EventEmitter);
        let client = EventEmitterClient::new(&env, &cid);
        client.emit_one(&42u32.into());
        let evs = env.events().all();
        assert_eq!(evs.len(), 1);
    }

    #[test]
    fn test_emit_batch() {
        let env = Env::default();
        let cid = env.register_contract(None, EventEmitter);
        let client = EventEmitterClient::new(&env, &cid);
        client.emit_batch(&5);
        assert_eq!(env.events().all().len(), 5);
    }
}
