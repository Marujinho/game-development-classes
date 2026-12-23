#!/bin/zsh -l
cd "$(dirname "$0")" && exec node src/server.js --open
