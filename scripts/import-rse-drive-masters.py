"""Prepare the private database payload and the public index from the approved release."""
import argparse
import csv
import json
import re
from pathlib import Path
from zipfile import ZipFile
from xml.etree import ElementTree as ET

W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
STEPS = ["Tirer les grandes lignes", "Stratégie et gouvernance", "Environnement",
         "Social et conditions de travail", "Achats responsables", "Ancrage territorial",
         "Clients et marché", "Mesurer et valoriser"]
FAMILIES = ["Cadrage, gouvernance et éthique", "Environnement, climat et ressources",
            "Social, santé et compétences", "Achats et fournisseurs", "Territoire, clients et offre",
            "Données, numérique et IA", "Évaluations et reporting"]
VERSION = "drive-2026-12-30"


def paragraphs(doc):
    return doc.find(W + "body")


def value(element):
    return "".join(node.text or "" for node in element.iter(W + "t"))


def style(element):
    node = element.find(f"{W}pPr/{W}pStyle")
    return node.get(W + "val", "") if node is not None else ""


def read_xml(archive, name):
    import io
    with ZipFile(io.BytesIO(archive.read(name))) as word:
        return ET.fromstring(word.read("word/document.xml"))


def load_guides(archive):
    guides = {}
    for name in archive.namelist():
        if not name.endswith("/00_Fiches_Pourquoi_ce_document.docx"):
            continue
        doc = read_xml(archive, name)
        texts = [value(node) for node in paragraphs(doc) if node.tag == W + "p"]
        end = len(texts)
        starts = [i for i, line in enumerate(texts) if line.startswith("FICHE D’USAGE  /  ")] + [end]
        for start, stop in zip(starts, starts[1:]):
            entry = [x for x in texts[start:stop] if x.strip()]
            key = entry[0].rsplit("/", 1)[1].strip()
            assert key not in guides and entry[4] == "Données à reprendre et à compléter"
            assert entry[6] == "Validation et preuves à conserver"
            guides[key] = {"why": entry[3], "inputs": entry[5], "check": entry[7], "links": []}
    return guides


def load_models(archive, guides):
    for name in archive.namelist():
        match = re.fullmatch(r"(01_Demarche_pas_a_pas|02_Bibliotheque_de_modeles)/(\d{2})/(\d{2}-\d{2,3}[A-Z]?)_.+\.docx", name)
        if not match:
            continue
        folder, group, key = match.groups()
        core = folder.startswith("01")
        doc = read_xml(archive, name)
        title = next(value(node) for node in paragraphs(doc) if style(node) == "Title")
        index = {"id": key, "title": title, "collection": "parcours" if core else "bibliotheque",
                 "group": (STEPS if core else FAMILIES)[int(group) - 1]}
        body = []
        started = False
        for node in paragraphs(doc):
            if node.tag == W + "p":
                line = value(node)
                if style(node).startswith("Heading"):
                    started = True
                    body.append("= " + line)
                elif started and line:
                    body.append(line)
            elif started and node.tag == W + "tbl":
                for i, row in enumerate(node.findall(W + "tr")):
                    cells = [value(cell).replace("|", "¦") for cell in row.findall(W + "tc")]
                    body.append(("# " if i == 0 else "~ ") + "|".join(cells))
        assert body
        yield index, {"id": key, "title": title, **guides[key], "body": body}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("--private-sql", type=Path, required=True)
    parser.add_argument("--index", type=Path, required=True)
    args = parser.parse_args()
    with ZipFile(args.archive) as archive:
        guides = load_guides(archive)
        records = list(load_models(archive, guides))
        mapping = list(csv.DictReader(archive.read("Correspondance_parcours_modeles.csv").decode("utf-8-sig").splitlines(), delimiter=";"))
    models, content = zip(*records)
    keys = {model["id"] for model in models}
    assert keys == set(guides) and len(keys) == len(models) == 106
    routes = {f"{STEPS.index(row['Étape']) + 1}:{row['Ressource existante']}": row["Nouveau modèle"] for row in mapping}
    assert set(routes.values()) <= keys and len(routes) == len(mapping) == 116
    args.index.write_text(json.dumps({"routes": routes}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    release = [*content, {"id": "__index", "models": models}]
    rows = json.dumps([{"version": VERSION, "id": item["id"], "content": item} for item in release], ensure_ascii=False, separators=(",", ":"))
    delimiter = "$lafi_release$"
    assert delimiter not in rows
    args.private_sql.write_text(
        "BEGIN;\nINSERT INTO fabrique_impact.rse_document_masters (version, id, content)\n"
        "SELECT version, id, content FROM jsonb_to_recordset("
        + delimiter + rows + delimiter + "::jsonb) AS data(version text,id text,content jsonb)\n"
        "ON CONFLICT (version,id) DO NOTHING;\n"
        "DO $$ BEGIN IF (SELECT count(*) FROM fabrique_impact.rse_document_masters "
        f"WHERE version='{VERSION}') <> 107 THEN RAISE EXCEPTION 'Catalogue incomplet'; END IF; END $$;\n"
        "COMMIT;\n", encoding="utf-8",
    )
    print(f"{len(models)} modèles. {len(routes)} références du parcours.")


if __name__ == "__main__":
    main()
