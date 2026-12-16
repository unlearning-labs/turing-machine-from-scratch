# Add two numbers written in unary: 111+11 means 3 + 2.
# Turn the + into a 1, then rub out the last 1.
start  1  ->  1  R  start
start  +  ->  1  R  right
right  1  ->  1  R  right
right  _  ->  _  L  erase
erase  1  ->  _  L  done
