#!/usr/bin/env python3
"""Rebuilds /assets/standards.js (built-in copy of the Standards tab) from templates/standards/standards.csv.
Run from the repo root:  python3 templates/standards/build.py
standards.csv has the same columns as the "Standards" tab of the Release Dates spreadsheet (export the tab as CSV to refresh it).
The live tab (gid 602793041, published to the web) overrides this built-in copy when the page can reach it."""
import json,os
d=os.path.dirname(os.path.abspath(__file__))
csv_text=open(os.path.join(d,"standards.csv"),encoding="utf-8").read()
tpl=open(os.path.join(d,"standards.tpl.js"),encoding="utf-8").read()
js=tpl.replace("/*CSV*/\"\"",json.dumps(csv_text,ensure_ascii=False))
open(os.path.join(d,"..","..","assets","standards.js"),"w",encoding="utf-8").write(js)
print("wrote assets/standards.js",len(js),"bytes")
