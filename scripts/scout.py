"""Herramientas locales de Scalavle. Python 3.10+, solo biblioteca estándar."""
import argparse
import base64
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
NIVELES = {"video", "imagen", "primer cuadro", "metadatos"}
COBERTURA = {"consultado", "pendiente", "sin cobertura"}
FRECUENCIAS = {"diario": 1, "interdiario": 2, "semanal": 7}
CLAVES = ("platform", "country", "query", "status", "filters")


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
        cob = limpiar(d.get("coverage")) or ("consultado" if payload["ads"] else "pendiente")
        if cob not in COBERTURA:
            raise ValueError("Cobertura no válida. Usa consultado, pendiente o sin cobertura.")
        if cob != "consultado" and payload["ads"]:
            raise ValueError("Un canal pendiente o sin cobertura no lleva fichas.")
        c = dict(platform=plat, country=pais, date=fecha(d["date"]), query=limpiar(d["query"]),
                 status=limpiar(d.get("status")), filters=limpiar(d.get("filters")),
                 estimated=payload.get("estimated_total_count"), coverage=cob,
                 coverage_note=limpiar(d.get("coverage_note")), rows=[])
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
                signal=limpiar(a.get("signal")), objective=limpiar(a.get("objective")),
                url=enlace(a["ad_snapshot_url"], plat)))
        cortes.append(c)
    return cortes


def visual(v):
    """Lo que el agente vio en la ficha. Sin pieza vista no se describe la pieza."""
    if not isinstance(v, dict):
        raise ValueError("visual debe ser un objeto.")
    r = {k: limpiar(v.get(k)) for k in ("nivel", "formato", "apertura", "demostracion", "texto", "cta")}
    r = {k: x for k, x in r.items() if x}
    r.setdefault("nivel", "metadatos")
    if r["nivel"] not in NIVELES:
        raise ValueError("Nivel visual no válido. Usa video, imagen, primer cuadro o metadatos.")
    if r["nivel"] == "metadatos" and len(r) > 1:
        raise ValueError("Con solo metadatos no describas la pieza.")
    if r["nivel"] != "video" and ("apertura" in r or "demostracion" in r):
        raise ValueError("Apertura y demostración requieren haber visto el video.")
    if v.get("fecha"):
        r["fecha"] = fecha(v["fecha"])
    return r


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
                                              prueba="",visual={"nivel":"metadatos"}))
            # Mantener la evidencia de cada ID incluso con títulos repetidos.
            a = dict(a)
            g["ads"].append(a)
            if j not in g["cuts"]:
                g["cuts"].append(j)
            note = notas.get(":".join(i),notas.get(a["id"],{}) if c["platform"]=="Meta" else {})
            for key in ("estado","angulo","motivo","prueba"):
                if key in note:
                    g[key]=limpiar(note[key])
            if "visual" in note:
                a["visual"]=visual(note["visual"])
                if len(g["ads"]) == 1:
                    g["visual"]=a["visual"]
            for k in ("resumen", "control", "variante", "indicador", "moneda", "tipo_precio"):
                if note.get(k):
                    a[k]=limpiar(note[k])
            if note.get("precio") is not None:
                precio = float(note["precio"])
                if not math.isfinite(precio) or precio < 0:
                    raise ValueError("Precio inválido.")
                a["precio"] = precio
            if g["estado"] not in ESTADOS:
                raise ValueError("Estado editorial inválido.")
    return sorted(grupos.values(), key=lambda g: (["probar","revisar","descartar"].index(g["estado"]),
                  not bool(g["ads"][0]["title"]), -len(g["ads"])))


def comparar(antes, despues):
    if len(antes)!=1 or len(despues)!=1:
        raise ValueError("Usa un solo corte por archivo.")
    a,b = antes[0],despues[0]
    if any(a[k]!=b[k] for k in CLAVES) or a["date"]>=b["date"]:
        raise ValueError("Usa filtros equivalentes y una fecha posterior.")
    x,y = [{f["id"]: f["url"] for f in t["rows"]} for t in (a,b)]
    return {"primera_observacion":[y[k] for k in y if k not in x],
            "ambos_cortes":[y[k] for k in y if k in x],
            "no_reaparecio":[x[k] for k in x if k not in y]}


def historial(cortes, frecuencia=None, min_dias=14):
    """Serie de cortes de una misma búsqueda. Registra observaciones, no bajas ni gasto."""
    if frecuencia is not None and frecuencia not in FRECUENCIAS:
        raise ValueError("Frecuencia no válida. Usa diario, interdiario o semanal.")
    if min_dias < 1:
        raise ValueError("min_dias debe ser positivo.")
    if not cortes or any(c[k]!=cortes[0][k] for c in cortes for k in CLAVES):
        raise ValueError("Todos los cortes deben compartir plataforma, país, consulta, estado y filtros.")
    cortes = sorted(cortes, key=lambda c: c["date"])
    if len({c["date"] for c in cortes}) != len(cortes):
        raise ValueError("Usa un solo corte por fecha.")
    validos = [c for c in cortes if c["coverage"]=="consultado"]
    if not validos:
        raise ValueError("Ningún corte tiene fichas consultadas.")
    dia = date.fromisoformat
    ads = {}
    for c in validos:
        for a in c["rows"]:
            h = ads.setdefault(a["id"], dict(id=a["id"],marca=a["brand"],titulo=a["title"],url=a["url"],
                                             primera_observacion=c["date"],observaciones=0))
            h["ultima_observacion"] = c["date"]
            h["observaciones"] += 1
    fechas = [c["date"] for c in validos]
    for h in ads.values():
        h["dias_entre_observaciones"] = (dia(h["ultima_observacion"])-dia(h["primera_observacion"])).days
        h["en_ultimo_corte"] = h["ultima_observacion"]==fechas[-1]
    lista = sorted(ads.values(), key=lambda h: (not h["en_ultimo_corte"],-h["dias_entre_observaciones"],h["id"]))
    b = cortes[0]
    res = dict(plataforma=b["platform"],pais=b["country"],consulta=b["query"],cortes=fechas,
               cortes_sin_datos=[c["date"] for c in cortes if c["coverage"]!="consultado"],
               sostenidos=[h["url"] for h in lista if h["en_ultimo_corte"] and h["dias_entre_observaciones"]>=min_dias],
               nuevos_en_ultimo_corte=[h["url"] for h in lista if len(fechas)>1 and h["primera_observacion"]==fechas[-1]],
               no_reaparecio=[h["url"] for h in lista if not h["en_ultimo_corte"]],anuncios=lista)
    if frecuencia:
        n = FRECUENCIAS[frecuencia]
        res |= dict(frecuencia=frecuencia,
                    saltos=[[x,y] for x,y in zip(fechas,fechas[1:]) if (dia(y)-dia(x)).days>n],
                    proximo_corte=(dia(fechas[-1])+timedelta(days=n)).isoformat())
    return res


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


def adjuntar_portadas(grupos, carpeta):
    """Carga local explícita por ID. No descarga creatividades."""
    root = Path(carpeta).resolve(strict=True)
    if not root.is_dir():
        raise ValueError("Indica una carpeta de portadas.")
    for grupo in grupos:
        for ad in grupo["ads"]:
            if not re.fullmatch(r"[a-zA-Z0-9_-]{1,120}",ad["id"]):
                continue
            nombre = f'{grupo["platform"]}-{grupo["country"]}-{ad["id"]}'
            for ext, mime in (("webp","webp"),("png","png"),("jpg","jpeg"),("jpeg","jpeg")):
                ruta = root / (nombre+"."+ext)
                if not ruta.is_file() or ruta.is_symlink():
                    continue
                if ruta.stat().st_size > 5*1024*1024:
                    raise ValueError(f"Reduce {ruta.name} a menos de 5 MB.")
                raw = ruta.read_bytes()
                if not (raw.startswith(b"\xff\xd8") if mime=="jpeg" else
                        raw.startswith(b"\x89PNG\r\n\x1a\n") if mime=="png" else
                        raw.startswith(b"RIFF") and raw[8:12]==b"WEBP"):
                    raise ValueError(f"Revisa el formato de {ruta.name}.")
                ad["portada"] = "data:image/"+mime+";base64,"+base64.b64encode(raw).decode("ascii")
                break


def informe(cortes,notas,cliente="",categoria="",portadas=None):
    if len({c['date'] for c in cortes})>1:
        raise ValueError("Separa los cortes de fechas distintas. Usa comparar para el seguimiento.")
    datos = {"cortes":[{k:v for k,v in c.items() if k!="rows"} | {"n":len(c["rows"])} for c in cortes],
             "grupos":agrupar(cortes,notas)}
    datos.update(cliente=limpiar(cliente), categoria=limpiar(categoria))
    if portadas:
        adjuntar_portadas(datos["grupos"], portadas)
    s=json.dumps(datos,ensure_ascii=False,allow_nan=False).replace("<",r"\u003c").replace(">",r"\u003e")
    return (BASE/"informe.html").read_text(encoding="utf8").replace("__DATOS__",s)


def main():
    p=argparse.ArgumentParser(description=__doc__)
    subs=p.add_subparsers(dest="accion",required=True)
    r=subs.add_parser("informe",help="Genera un informe HTML de las fichas obtenidas por el agente.")
    r.add_argument("archivo")
    r.add_argument("--notas", help="Por ID, admite precio numérico, moneda, tipo_precio, visual, resumen, control, variante e indicador.")
    r.add_argument("--cliente",default="",help="Nombre del cliente para el encabezado y los guardados.")
    r.add_argument("--categoria",default="",help="Línea o categoría de producto.")
    r.add_argument("--portadas",help="Carpeta de imágenes autorizadas, p. ej. Meta-PE-123.jpg (PNG, JPG o WebP).")
    r.add_argument("--salida",default="informe.html")
    c=subs.add_parser("comparar",help="Contrasta dos cortes con los mismos filtros.")
    c.add_argument("antes")
    c.add_argument("despues")
    h=subs.add_parser("seguimiento",help="Resume una carpeta con un corte por fecha de la misma búsqueda.")
    h.add_argument("carpeta")
    h.add_argument("--frecuencia",choices=sorted(FRECUENCIAS))
    h.add_argument("--min-dias",type=int,default=14)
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
            out.write_text(informe(normalizar(leer(a.archivo)),leer(a.notas) if a.notas else {},a.cliente,a.categoria,a.portadas),encoding="utf8")
            print(out)
            return
        if a.accion=="seguimiento":
            archivos=sorted(Path(a.carpeta).glob("*.json"))
            cortes=[x for f in archivos for x in normalizar(leer(f))]
            if len(cortes)!=len(archivos):
                raise ValueError("Cada archivo debe contener una sola búsqueda.")
            res=historial(cortes,a.frecuencia,a.min_dias)
        elif a.accion=="comparar":
            res=comparar(normalizar(leer(a.antes)),normalizar(leer(a.despues)))
        else:
            res=evaluar(**{k:v for k,v in vars(a).items() if k!="accion"})
        print(json.dumps(res,indent=2,ensure_ascii=False))
    except (KeyError,TypeError,ValueError,OSError,OverflowError,AttributeError) as ex:
        p.error(f"Revisa los datos de entrada. {ex}")

if __name__=="__main__":
    main()
