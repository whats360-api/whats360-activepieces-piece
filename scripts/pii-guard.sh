#!/bin/sh
# Thin wrapper so a hook or a workflow can call the gate without knowing it is Python.
exec python3 "$(dirname "$0")/pii_guard.py" "$@"
