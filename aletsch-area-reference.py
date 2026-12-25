"""Reference recreation of the documented Aletsch area comparison.

Requires Python 3, geopandas and shapely >=2.
Usage: python aletsch-area-reference.py SGI_1973.shp SGI_2016_glaciers.shp SGI_2023_glaciers.shp
This is a reference script, not the original analysis notebook; no source data are bundled.
"""
import argparse
import geopandas as gpd
from shapely import make_valid, union_all

TARGET = "B36-26"

def read_glacier(path, field):
    gdf = gpd.read_file(path)
    if gdf.crs is None:
        raise ValueError(f"Missing CRS: {path}")
    if field not in gdf.columns:
        raise ValueError(f"Missing glacier identifier field {field}: {path}")
    selected = gdf.loc[gdf[field].astype(str).str.strip().eq(TARGET)].to_crs(2056)
    if selected.empty:
        raise ValueError(f"Glacier {TARGET} not found: {path}")
    geom = union_all([make_valid(g) for g in selected.geometry if g is not None and not g.is_empty])
    if geom.is_empty or geom.area <= 0:
        raise ValueError(f"No valid glacier area: {path}")
    return geom

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sgi1973")
    parser.add_argument("sgi2016")
    parser.add_argument("sgi2023")
    args = parser.parse_args()
    a = read_glacier(args.sgi1973, "SGI")
    b = read_glacier(args.sgi2016, "sgi-id")
    c = read_glacier(args.sgi2023, "sgi-id")
    km2 = lambda g: g.area / 1e6
    for year, geom in [(1973,a),(2017,b),(2023,c)]:
        print(f"{year}: {km2(geom):.3f} km²")
    print(f"Net area loss: {km2(a)-km2(c):.3f} km² ({100*(a.area-c.area)/a.area:.2f}%)")
    print(f"Common extent: {km2(a.intersection(c)):.3f} km²")
    print(f"1973-only extent: {km2(a.difference(c)):.3f} km²")
    print(f"2023-only extent: {km2(c.difference(a)):.3f} km²")
    print("Interpretation: planimetric outline change, not ice volume or mass balance.")
if __name__ == "__main__":
    main()
