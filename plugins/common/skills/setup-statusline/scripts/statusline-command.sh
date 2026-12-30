#!/usr/bin/env bash
# Claude Code status line: [user@host folder] branch | model | ctx N%

input=$(cat)

# Gruvbox dark palette (24-bit color)
c() { printf '\033[38;2;%sm' "$1"; }
gray=$(c '146;131;116')   # #928374
red=$(c '251;73;52')      # #fb4934
green=$(c '184;187;38')   # #b8bb26
yellow=$(c '250;189;47')  # #fabd2f
blue=$(c '131;165;152')   # #83a598
purple=$(c '211;134;155') # #d3869b
aqua=$(c '142;192;124')   # #8ec07c
reset=$(printf '\033[0m')

# [user@host folder], from the PS1 in ~/.bashrc
dir=$(printf '%s\n' "$input" | sed -n 's/.*"current_dir" *: *"\([^"]*\)".*/\1/p')
[ -n "$dir" ] || dir=$PWD
if [ "$dir" = "$HOME" ]; then base='~'; else base=$(basename -- "$dir"); fi
host=$(uname -n)
printf '%s[%s%s@%s %s%s%s]' "$gray" "$green" "$(id -un)" "${host%%.*}" "$blue" "$base" "$gray"

# Model name and context usage. Fields are matched by their full JSON path,
# so rate_limits.*.used_percentage is never taken for the context one.
{ IFS= read -r model; IFS= read -r used; } < <(printf '%s\n' "$input" | LC_ALL=C awk '
  function emit(v,    path, i) {
    path = key[1]
    for (i = 2; i <= depth; i++) path = path "." key[i]
    if (path == "model.display_name") {
      gsub(/\\"/, "\"", v)
      model = v
    } else if (path == "context_window.used_percentage" && v ~ /^[0-9]/) {
      used = sprintf("%.0f", v)
    }
  }
  { s = s $0 " " }
  END {
    while (length(s) > 0) {
      if (match(s, /^"([^"\\]|\\.)*"/)) {
        str = substr(s, 2, RLENGTH - 2)
        if (substr(s, RLENGTH + 1) ~ /^[ \t\r]*:/) key[depth] = str
        else emit(str)
      } else if (match(s, /^[{[]/)) {
        key[++depth] = ""
      } else if (match(s, /^[]}]/)) {
        depth--
      } else if (match(s, /^[^]["{}:, \t\r]+/)) {
        emit(substr(s, 1, RLENGTH))
      } else {
        RLENGTH = 1
      }
      s = substr(s, RLENGTH + 1)
    }
    print model
    print used
  }')

# Branch name, or short commit hash when HEAD is detached; empty outside a repo
branch=$(git --no-optional-locks -C "$dir" symbolic-ref --quiet --short HEAD 2>/dev/null ||
  git --no-optional-locks -C "$dir" rev-parse --short HEAD 2>/dev/null)

# Context color: green below 50%, yellow from 50%, red from 80%
ctx=$green
[ "${used:-0}" -ge 50 ] && ctx=$yellow
[ "${used:-0}" -ge 80 ] && ctx=$red

sep=' '
show() { # color, text
  [ -n "$2" ] || return 0
  printf '%s%s%s%s' "$gray" "$sep" "$1" "$2"
  sep=' | '
}
show "$aqua" "$branch"
show "$purple" "$model"
show "$ctx" "${used:+ctx $used%}"
printf '%s' "$reset"
