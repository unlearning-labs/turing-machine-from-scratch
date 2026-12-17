# Exercise 1 answer: add TWO marks.
# 111 becomes 11111. One more state: after
# the first new mark, write a second one.
findEnd  1  ->  1  R  findEnd
findEnd  _  ->  1  R  second
second   _  ->  1  R  done
