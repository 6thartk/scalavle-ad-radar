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

if __name__=="__main__":
    unittest.main()
