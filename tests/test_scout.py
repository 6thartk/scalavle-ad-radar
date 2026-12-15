import sys
import copy
import unittest
from pathlib import Path

BASE=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(BASE/"scripts"))
import scout as s

class Pruebas(unittest.TestCase):
    def setUp(self):
        self.raw=s.leer(BASE/"examples/meta-peru.json")
        self.notes=s.leer(BASE/"examples/criterio.json")
        self.c=s.normalizar(self.raw)

    def test_familias(self):
        g=s.agrupar(self.c,self.notes)
        self.assertEqual(len(g),10)
        self.assertEqual(sum(len(x["ads"]) for x in g),12)
        self.assertEqual(sum(x["estado"]=="probar" for x in g),2)
        self.assertEqual(sum(x["estado"]=="descartar" for x in g),1)
        self.assertEqual([len(x["ads"]) for x in g if not x["ads"][0]["title"]],[1]*4)

    def test_no_suma_entre_consultas(self):
        g=s.agrupar(self.c+self.c,self.notes)
        self.assertEqual(len(g),10)
        self.assertEqual(sum(len(x["ads"]) for x in g),12)

    def test_hora_y_precision(self):
        self.assertEqual(self.c[0]["rows"][0]["id"],"29195327870166486")
        self.assertEqual(self.c[1]["rows"][2]["created"],"2026-12-14")

    def test_comparacion(self):
        antes=copy.deepcopy(self.c[:1])
        antes[0]["date"]="2026-12-14"
        antes[0]["rows"].pop()
        r=s.comparar(antes,self.c[:1])
        self.assertEqual(len(r["primera_observacion"]),1)
        self.assertEqual(len(r["ambos_cortes"]),5)
        with self.assertRaises(ValueError):
            s.comparar(antes,self.c[1:])

    def test_sin_sesgo_de_redondeo(self):
        self.assertEqual(s.evaluar(200,12,1000,20,3,10,150,True)["estado"],"Cumple objetivos del periodo")
        self.assertEqual(s.evaluar(200.001,10,1000,20,3,10,150,True)["estado"],"Fuera de objetivos")
        self.assertNotEqual(s.evaluar(200,10,1000,20,3,10,150,False)["estado"],"Cumple objetivos del periodo")
        self.assertEqual(s.evaluar(200,2,1000,120,3,10,150,True)["estado"],"Muestra de compras insuficiente")

    def test_denominadores(self):
        r=s.evaluar(0,0,0,20,3,1,100,True)
        self.assertIsNone(r["cpa"])
        self.assertIsNone(r["roas"])
        with self.assertRaises(ValueError):
            s.evaluar(-10,0,0,20,3,1,100,True)

    def test_datos_externos(self):
        for bad in ["https://facebook.com.example.org","javascript:alert(1)","https://facebook.com/?access_token=test"]:
            with self.assertRaises(ValueError):
                s.enlace(bad,"Meta")
        self.c[0]["rows"][0]["title"]="</script><b>test</b>"
        self.assertNotIn("</script><b>test",s.informe(self.c,{}))

    def test_otras_fuentes(self):
        for plat,host in [("TikTok","ads.tiktok.com"),("Pinterest","ads.pinterest.com"),("YouTube","adstransparency.google.com")]:
            d=dict(platform=plat,query="test",country="ES",date="2026-12-15",ads=[
                dict(id="demo",page_name="Ejemplo",ad_snapshot_url="https://"+host+"/")])
            self.assertEqual(s.normalizar(d)[0]["platform"],plat)

    def test_evidencia_visual(self):
        i=self.c[0]["rows"][0]["id"]
        g=s.agrupar(self.c,{i:{"visual":{"nivel":"video","formato":"Video vertical","apertura":"Modelo gira con el polo puesto","fecha":"2026-12-16"}}})
        v=next(x for x in g if x["ads"][0]["id"]==i)["visual"]
        self.assertEqual((v["nivel"],v["fecha"]),("video","2026-12-16"))
        self.assertEqual(sum(x["visual"]["nivel"]=="metadatos" for x in g),9)
        self.assertIn("Lo que se ve",s.informe(self.c,{i:{"visual":{"nivel":"imagen","formato":"Carrusel"}}}))
        for malo in [{"nivel":"metadatos","formato":"Video"},{"nivel":"primer cuadro","apertura":"Gira"},{"nivel":"visto"},"video"]:
            with self.assertRaises(ValueError):
                s.agrupar(self.c,{i:{"visual":malo}})

    def test_cobertura_por_canal(self):
        self.assertEqual([c["coverage"] for c in self.c],["consultado"]*2+["pendiente"]*3)
        base=dict(platform="Pinterest",query="test",country="PE",date="2026-12-15")
        self.assertEqual(s.normalizar(base|dict(coverage="sin cobertura",ads=[]))[0]["coverage"],"sin cobertura")
        ficha=dict(id="demo",page_name="Ejemplo",ad_snapshot_url="https://ads.pinterest.com/")
        with self.assertRaises(ValueError):
            s.normalizar(base|dict(coverage="pendiente",ads=[ficha]))
        r=s.normalizar(base|dict(ads=[ficha|dict(signal="Top 10 % de CTR",objective="Conversiones")]))[0]["rows"][0]
        self.assertEqual((r["signal"],r["objective"]),("Top 10 % de CTR","Conversiones"))

    def test_seguimiento(self):
        def corte(dia,quitar=(),vacio=False):
            c=copy.deepcopy(self.c[0])
            c["date"]=dia
            c["rows"]=[] if vacio else [a for n,a in enumerate(c["rows"]) if n not in quitar]
            if vacio:
                c["coverage"]="pendiente"
            return c
        serie=[corte("2026-12-15"),corte("2026-12-17",quitar=(0,)),corte("2026-12-19",vacio=True),corte("2026-12-31",quitar=(0,1))]
        r=s.historial(serie[::-1],"interdiario",14)
        self.assertEqual(r["cortes"],["2026-12-15","2026-12-17","2026-12-31"])
        self.assertEqual(r["cortes_sin_datos"],["2026-12-19"])
        self.assertEqual((len(r["sostenidos"]),len(r["no_reaparecio"]),r["nuevos_en_ultimo_corte"]),(4,2,[]))
        self.assertEqual((r["saltos"],r["proximo_corte"]),([["2026-12-17","2026-12-31"]],"2027-01-02"))
        self.assertEqual(s.historial(serie,"semanal",30)["sostenidos"],[])
        self.assertEqual(s.historial(serie[:1])["nuevos_en_ultimo_corte"],[])
        for mala in [serie[:1]*2,[serie[0],self.c[1]],serie[2:3]]:
            with self.assertRaises(ValueError):
                s.historial(mala)
        with self.assertRaises(ValueError):
            s.historial(serie,"mensual")

    def test_anuncio_ganador(self):
        i = "1184044634376546"
        razon = "El título muestra un pack con precio.</script><b>x</b>"
        notas = {i: {"ganador": True, "por_que_ganador": razon, "visto": "Se lee el precio en el título.",
                     "inferido": "Podría servir como pack.", "versiones": 2, "dias_desde_inicio": 18,
                     "senales": ["dias_activo", ""], "visual": {"nivel": "metadatos"}}}
        html = s.informe(self.c[:1], notas)
        self.assertIn('"ganador": true', html)
        self.assertIn('"por_que_ganador": "El título muestra un pack con precio.', html)
        self.assertIn('"dias_desde_inicio": 18', html)
        self.assertIn('"versiones": 2', html)
        self.assertIn("Se lee el precio en el título.", html)
        self.assertIn("Anuncio ganador", html)
        self.assertIn("Por qué es ganador", html)
        self.assertNotIn("precio.</script>", html)
        self.assertNotIn('"ganador":', s.informe(self.c, {}))
        falso = s.informe(self.c[:1], {i: {"ganador": False, "por_que_ganador": "Queda como ficha."}})
        self.assertIn('"ganador": false', falso)
        self.assertIn("Queda como ficha.", falso)

if __name__=="__main__":
    unittest.main()
