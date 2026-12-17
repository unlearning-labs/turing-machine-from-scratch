# Add one mark to a row: 111 becomes 1111.
# Walk right over the marks; write a mark
# on the first empty square.
findEnd  1  ->  1  R  findEnd
findEnd  _  ->  1  R  done
