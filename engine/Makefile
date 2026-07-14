# Makefile — Rust Engine Build System

.PHONY: build test clean fmt check run

all: build test

build:
	@echo "🔨 Building engine..."
	cargo build --release
	@echo "✅ Build complete."

test:
	@echo "🧪 Running test suite..."
	cargo test
	@echo "✅ All tests passed."

fmt:
	cargo fmt --all

check:
	cargo clippy --all-targets -- -D warnings

run:
	cargo run --release

clean:
	cargo clean

ci: fmt check test build
	@echo "🎉 Full CI pipeline passed locally!"
