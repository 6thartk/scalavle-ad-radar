"""Herramientas locales de Scalavle. Python 3.10+, solo biblioteca estándar."""
import argparse
import json
import math
import re
import unicodedata
from datetime import datetime, date, timezone, timedelta
from pathlib import Path
from urllib.parse import urlsplit

BASE = Path(__file__).resolve().parent
LIMA = timezone(timedelta(hours=-5))
HOSTS = {"Meta": ("facebook.com",), "TikTok": ("tiktok.com",),
         "Pinterest": ("pinterest.com",), "YouTube": ("google.com", "youtube.com", "youtu.be")}
ESTADOS = {"probar", "revisar", "descartar"}


def leer(path):
    return json.loads(Path(path).read_text(encoding="utf-8-sig"))


def limpiar(s):
    return " ".join(unicodedata.normalize("NFC", str(s or "")).split())


def enlace(s, platform):
    u = urlsplit(s)
    host = u.hostname or ""
    if (u.scheme != "https" or u.username is not None or u.password is not None
            or not any(host == x or host.endswith("." + x) for x in HOSTS[platform])
            or re.search(r"token|signature|secret|api.key|[\s\\]", s, re.I)):
        raise ValueError("Usa una ficha pública HTTPS del dominio oficial sin credenciales.")
    return s


def fecha(s):
    if s is None or s == "":
        return ""
    if isinstance(s, (float, int)) or re.fullmatch(r"\d{9,10}",str(s)):
        return datetime.fromtimestamp(int(s), LIMA).date().isoformat()
    return date.fromisoformat(str(s)[:10]).isoformat()


def normalizar(datos):
    """Consulta y filas. Nunca interpreta estimaciones como una lista completa."""
    if isinstance(datos, dict):
        datos = [datos]
    if not isinstance(datos, list) or not datos:
        raise ValueError("Necesito al menos un corte.")
    cortes = []
    for d in datos:
        plat = d["platform"]
        if plat not in HOSTS:
            raise ValueError("Plataforma no válida.")
        payload = d.get("results", d)
        if isinstance(payload, str):
            payload = json.loads(payload)
        if not isinstance(payload["ads"], list):
            raise ValueError("ads debe ser una lista de fichas.")
        pais = limpiar(d["country"]).upper()
        if not re.fullmatch("[A-Z]{2}", pais):
            raise ValueError("Indica un país en dos letras.")
        c = dict(platform=plat, country=pais, date=fecha(d["date"]), query=limpiar(d["query"]),
                 status=limpiar(d.get("status")), filters=limpiar(d.get("filters")),
                 estimated=payload.get("estimated_total_count"), rows=[])
        if not c["date"] or not c["query"]:
            raise ValueError("Faltan la fecha o la consulta.")
        vistos = set()
        for a in payload["ads"]:
            i = limpiar(a["id"])
            if not i:
                raise ValueError("ID vacío.")
            if i in vistos:
                continue
            vistos.add(i)
            c["rows"].append(dict(id=i,brand=limpiar(a["page_name"]) or "Marca sin verificar",
                page=limpiar(a.get("page_id")), title=limpiar(a.get("ad_creative_link_title")),
                body=limpiar(a.get("ad_creative_body")), start=fecha(a.get("ad_delivery_start_time")),
                created=fecha(a.get("ad_creation_time")),
                url=enlace(a["ad_snapshot_url"], plat)))
        cortes.append(c)
    return cortes


def agrupar(cortes, notas):
    grupos, ids = {}, set()
    for j,c in enumerate(cortes):
        for a in c["rows"]:
            i = (c["platform"],c["country"],a["id"])
            ident = a["page"] or (a["brand"].casefold() if a["brand"] != "Marca sin verificar" else a["id"])
            clave = (i[:2], ident, a["title"].casefold()) if a["title"] else (i[:2], ident, None, a["id"])
            if i in ids:
                existente = next(x for x in grupos.values() if i[:2]==(x["platform"],x["country"]) and
                                  any(t["id"]==i[2] for t in x["ads"]))
                if j not in existente["cuts"]:
                    existente["cuts"].append(j)
                continue
            ids.add(i)
            g = grupos.setdefault(clave,dict(platform=c["platform"],country=c["country"],
                                              cuts=[],ads=[],estado="revisar",angulo="Ficha pendiente",
                                              motivo="Comprueba el producto y la pieza en la biblioteca.",
                                              prueba=""))
            g["ads"].append(a)
            if j not in g["cuts"]:
                g["cuts"].append(j)
            note = notas.get(":".join(i),notas.get(a["id"],{}) if c["platform"]=="Meta" else {})
            for key in ("estado","angulo","motivo","prueba"):
                if key in note:
                    g[key]=limpiar(note[key])
            if g["estado"] not in ESTADOS:
                raise ValueError("Estado editorial inválido.")
    return sorted(grupos.values(), key=lambda g: (["probar","revisar","descartar"].index(g["estado"]),
                  not bool(g["ads"][0]["title"]), -len(g["ads"])))


def comparar(antes, despues):
    if len(antes)!=1 or len(despues)!=1:
        raise ValueError("Usa un solo corte por archivo.")
    a,b = antes[0],despues[0]
    if any(a[k]!=b[k] for k in ("platform","country","query","status","filters")) or a["date"]>=b["date"]:
        raise ValueError("Usa filtros equivalentes y una fecha posterior.")
    x,y = [{f["id"]: f["url"] for f in t["rows"]} for t in (a,b)]
    return {"primera_observacion":[y[k] for k in y if k not in x],
            "ambos_cortes":[y[k] for k in y if k in x],
            "no_reaparecio":[x[k] for k in x if k not in y]}


def evaluar(gasto,compras,valor,cpa_max,roas_min,min_compras,min_gasto,cerrado=False):
    vals = [gasto,compras,valor,cpa_max,roas_min,min_compras,min_gasto]
    if any(v<0 or not math.isfinite(v) for v in vals) or min(cpa_max,roas_min,min_compras,min_gasto)<=0:
        raise ValueError("Usa valores finitos no negativos y metas y mínimos positivos.")
    cpa, roas = (gasto/compras if compras else None), (valor/gasto if gasto else None)
    if not cerrado or gasto<min_gasto:
        r = "Ventana abierta o gasto insuficiente"
    elif not compras:
        r = "Sin compras al cierre"
    elif compras<min_compras:
        r = "Muestra de compras insuficiente"
    elif cpa<=cpa_max and roas>=roas_min:
        r = "Cumple objetivos del periodo"
    else:
        r = "Fuera de objetivos"
    return dict(cpa=round(cpa,2) if cpa is not None else None,
                roas=round(roas,3) if roas is not None else None,estado=r)


def informe(cortes,notas):
    if len({c['date'] for c in cortes})>1:
        raise ValueError("Separa los cortes de fechas distintas. Usa comparar para el seguimiento.")
    datos = {"cortes":[{k:v for k,v in c.items() if k!="rows"} | {"n":len(c["rows"])} for c in cortes],
             "grupos":agrupar(cortes,notas)}
    s=json.dumps(datos,ensure_ascii=False,allow_nan=False).replace("<",r"\u003c").replace(">",r"\u003e")
    return (BASE/"informe.html").read_text(encoding="utf8").replace("__DATOS__",s)


def main():
    p=argparse.ArgumentParser(description=__doc__)
    subs=p.add_subparsers(dest="accion",required=True)
    r=subs.add_parser("informe",help="Genera un informe HTML de las fichas obtenidas por el agente.")
    r.add_argument("archivo")
    r.add_argument("--notas")
    r.add_argument("--salida",default="informe.html")
    c=subs.add_parser("comparar",help="Contrasta dos cortes con los mismos filtros.")
    c.add_argument("antes")
    c.add_argument("despues")
    e=subs.add_parser("evaluar",help="Comprueba metas de una pieza propia.")
    for campo in ("gasto","compras","valor","cpa-max","roas-min","min-compras","min-gasto"):
        e.add_argument("--"+campo,required=True,type=int if "compras" in campo else float)
    e.add_argument("--cerrado",action="store_true")
    a=p.parse_args()
    try:
        if a.accion=="informe":
            out=Path(a.salida)
            if out.suffix.lower()!=".html" or out.resolve()==BASE/"informe.html":
                raise ValueError("Elige otro destino .html.")
            out.write_text(informe(normalizar(leer(a.archivo)),leer(a.notas) if a.notas else {}),encoding="utf8")
            print(out)
            return
        if a.accion=="comparar":
            res=comparar(normalizar(leer(a.antes)),normalizar(leer(a.despues)))
        else:
            res=evaluar(**{k:v for k,v in vars(a).items() if k!="accion"})
        print(json.dumps(res,indent=2,ensure_ascii=False))
    except (KeyError,TypeError,ValueError,OSError,OverflowError,AttributeError) as ex:
        p.error(f"Revisa los datos de entrada. {ex}")

if __name__=="__main__":
    main()
