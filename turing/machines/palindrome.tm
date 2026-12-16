# Is a string of a's and b's the same backwards?
# Rub out the first letter, remember it in the state,
# run to the far end, and check the last letter matches.
start   a    ->  _  R  haveA
start   b    ->  _  R  haveB
start   _    ->  _  R  yes
haveA   a,b  ->  *  R  haveA
haveA   _    ->  _  L  checkA
haveB   a,b  ->  *  R  haveB
haveB   _    ->  _  L  checkB
checkA  a    ->  _  L  back
checkA  b    ->  b  L  no
checkA  _    ->  _  L  yes
checkB  b    ->  _  L  back
checkB  a    ->  a  L  no
checkB  _    ->  _  L  yes
back    a,b  ->  *  L  back
back    _    ->  _  R  start
