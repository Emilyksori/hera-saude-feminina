"""Valida a composição já resolvida sem registrar o conteúdo ou as credenciais."""
import json
import re
import sys
from pathlib import Path

def check(ok, label):
    if not ok:
        sys.exit("Revisar " + label)

domain = "herasaude.duckdns.org"
origin = "https://" + domain
file, release = sys.argv[1:]
lines = Path(file).read_text().splitlines()
env = dict(line.split("=", 1) for line in lines)
check(len(lines) == len(env) and set(env) == {
    "DOMAIN", "APP_ORIGIN", "HERA_TEST", "NODE_ENV", "POSTGRES_PASSWORD", "APP_DB_PASSWORD"
}, "variáveis")
check(env["DOMAIN"] == domain and env["APP_ORIGIN"] == origin, "domínio")
check(env["NODE_ENV"] == "production" and env["HERA_TEST"] == "0", "ambiente")
p, a = env["POSTGRES_PASSWORD"], env["APP_DB_PASSWORD"]
check(p != a and all(re.fullmatch("[0-9a-f]{80}", v) for v in (p, a)), "segredos")
doc = json.load(sys.stdin)
services = doc["services"]
nets = dict(postgres={"database"}, backend={"database", "application"},
            frontend={"application", "proxy"}, caddy={"web", "proxy"})
check(doc["name"] == "hera" and services.keys() == nets.keys(), "projeto")
for name, networks in nets.items():
    s = services[name]
    check(s["image"] == "hera-" + name + ":" + release and not s.get("build"), "imagem " + name)
    check(s["restart"] == "unless-stopped" and set(s["networks"]) == networks, "redes " + name)
    ports = sorted((int(x["published"]), x["target"], x["protocol"]) for x in s.get("ports", []))
    check(ports == ([(80, 80, "tcp"), (443, 443, "tcp")] if name == "caddy" else []), "portas")
for name in ("application", "database", "proxy"):
    check(doc["networks"][name]["internal"], "isolamento")
for name, target, volume in (("postgres", "/var/lib/postgresql/data", "pgdata"),
                             ("caddy", "/data", "certificates"), ("caddy", "/config", "config")):
    check(doc["volumes"][volume]["name"] == "hera_" + volume and any(
        v.get("source") == volume and v["target"] == target for v in services[name]["volumes"]
    ), "persistência")
pg = services["postgres"]["environment"]
be = services["backend"]["environment"]
check(pg["POSTGRES_PASSWORD"] == p and pg["APP_DB_PASSWORD"] == a and pg["POSTGRES_DB"] == "hera", "banco")
check(be["DATABASE_URL"] == "postgresql://hera:" + a + "@postgres:5432/hera", "conexão")
check(be["NODE_ENV"] == "production" and be["APP_ORIGIN"] == origin and be["BEHIND_PROXY"] == "1", "API")
check(be["HERA_TEST"] == be["HERA_DEMO"] == "0" and be["ALLOW_REMOTE_AI"] == be["CARE_LOCAL_AI"] == "false", "modos")
check(services["frontend"]["environment"]["TRUST_CADDY"] == "1" and
      services["caddy"]["environment"]["DOMAIN"] == domain, "proxy")
