# Last exercise answer: even or odd marks?
# The state is the memory:
#   start = even so far, oddSoFar = odd so far
start     1  ->  1  R  oddSoFar
oddSoFar  1  ->  1  R  start
start     _  ->  _  L  even
oddSoFar  _  ->  _  L  odd
