mod indexer;
mod api;
mod models;

use anyhow::Result;
use tracing_subscriber::EnvFilter;

#[tokio::main]
async fn main() -> Result<()> {
    tracing_subscriber::fmt()
        .with_env_filter(EnvFilter::from_default_env())
        .init();

    let db_url = std::env::var("DATABASE_URL")
        .unwrap_or_else(|_| "postgres://user:pass@localhost:5432/lumina-vision".into());

    let pool = sqlx::PgPool::connect(&db_url).await?;
    sqlx::migrate!("./migrations").run(&pool).await?;

    let state = api::AppState { pool: pool.clone() };

    tokio::try_join!(
        indexer::run(pool),
        api::serve(state),
    )?;

    Ok(())
}
