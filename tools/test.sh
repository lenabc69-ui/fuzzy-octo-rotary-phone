#!/bin/sh
# Runs every test. From the project folder: sh tools/test.sh
cd "$(dirname "$0")/.." && /System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc -m tests/run.js
