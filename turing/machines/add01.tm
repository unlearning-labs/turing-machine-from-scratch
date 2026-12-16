# The unary adder again, for tapes of 0s and 1s
# (0 is the blank): 1110110 means 3 + 2.
start  1  ->  1  R  start
start  0  ->  1  R  right
right  1  ->  1  R  right
right  0  ->  0  L  erase
erase  1  ->  0  L  done
