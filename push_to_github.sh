#!/usr/bin/env bash
set -e

if [ -z "$1" ]; then
  echo "Usage: $0 <git-remote-url>"
  echo "Example: $0 git@github.com:username/brainwave-quiz.git"
  exit 1
fi

REMOTE_URL="$1"

# initialize repo if needed
if [ ! -d .git ]; then
  echo "Initializing git repository..."
  git init
fi

# stage files
git add .

# commit if there are staged changes
if git diff --cached --quiet; then
  echo "No changes to commit."
else
  git commit -m "Initial commit: BrainWave Quiz App"
fi

# ensure main branch
git branch -M main 2>/dev/null || true

# add remote (or set it)
if git remote | grep -q "origin"; then
  git remote set-url origin "$REMOTE_URL"
else
  git remote add origin "$REMOTE_URL"
fi

# push
echo "Pushing to remote: $REMOTE_URL (branch: main)"
git push -u origin main

echo "Done."