# Add one to a binary number.
# The head starts on the leftmost digit: walk right
# to the end, then carry back to the left.
start  0  ->  0  R  start
start  1  ->  1  R  start
start  _  ->  _  L  carry
carry  1  ->  0  L  carry
carry  0  ->  1  L  done
carry  _  ->  1  L  done
