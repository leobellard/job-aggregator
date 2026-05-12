from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List

class Settings(BaseSettings):
    postgres_user: str
    postgres_password: str
    postgres_db: str
    postgres_host: str = "db"
    postgres_port: int = 5432

    jwt_secret: str
    jwt_algorithm: str = "HS256"
    jwt_expiration_minutes: int = 60
    jwt_refresh_token_expire_days: int = 7

    welovedevs_api_key: str
    welovedevs_api_base_url: str = "https://epi-api.welovedevs.com"

    app_env: str = "development"
    backend_cors_origins: str = "http://localhost:3000"
    log_level: str = "INFO"

    eu_country_codes: str = "FR,DE,NL,BE,ES,PT,PL,GB,SE,IT,CH,IE,DK,FI,NO,AT,CZ,RO"

    eur_gbp: float = 1.17
    eur_pln: float = 0.23
    eur_sek: float = 0.087
    eur_chf: float = 1.04
    eur_dkk: float = 0.134
    eur_nok: float = 0.086
    eur_czk: float = 0.040
    eur_ron: float = 0.20

    login_rate_limit: int = 5
    ingestion_rate_limit_sleep: float = 1.0
    
    @property
    def exchange_rates(self) -> dict:
        """Returns all exchange rates as a dict: {'GBP': 1.17, ..}"""
        return {
            "GBP": self.eur_gbp,
            "PLN": self.eur_pln,
            "SEK": self.eur_sek,
            "CHF": self.eur_chf,
            "DKK": self.eur_dkk,
            "NOK": self.eur_nok,
            "CZK": self.eur_czk,
            "RON": self.eur_ron,
        }

    @property
    def eu_countries_list(self) -> List[str]:
        """Returns the configured EU country codes as a list."""
        return [country.strip() for country in self.eu_country_codes.split(",") if country.strip()]

    @property
    def database_url(self) -> str:
        """Build the full DB connection string"""
        return (
            f"postgresql://{self.postgres_user}:{self.postgres_password}"
            f"@{self.postgres_host}:{self.postgres_port}/{self.postgres_db}"
        )

    model_config = SettingsConfigDict(
        env_file = ".env",
        env_file_encoding = "utf-8",
        case_sensitive = False,
        extra="ignore"
    )

settings = Settings()
