# A universal Turing machine: one fixed rule table that
# runs ANY machine written on its tape. The tape holds:
#
#   $ ;rule;rule;rule | state . % cells
#
#   rule   state-bits read write move next-state-bits
#          (symbols 0/1; moves < and >)
#   state  the simulated machine's state, in bits
#   .      a slot for the symbol under the simulated head
#   cells  the simulated tape: a = 0, b = 1,
#          a capital letter marks the simulated head
#
# Marks while working: 0,1 become x,y once used; < > become
# { }; the rule being tried has : in front instead of ;

# 1. Make the first rule the candidate.
start      $     ->  $  R  start
start      ;     ->  :  R  seek_head
start      |     ->  |  R  tidy

# 2. Find the simulated head; copy its symbol to the slot.
seek_head  A     ->  A  L  carry0
seek_head  B     ->  B  L  carry1
seek_head  *     ->  *  R  seek_head
carry0     %     ->  %  L  slot0
carry0     *     ->  *  L  carry0
carry1     %     ->  %  L  slot1
carry1     *     ->  *  L  carry1
slot0      .     ->  0  L  to_key
slot1      .     ->  1  L  to_key

# 3. Compare state+symbol with the rule, bit by bit.
to_key     |     ->  |  R  key_bit
to_key     *     ->  *  L  to_key
key_bit    x,y   ->  *  R  key_bit
key_bit    0     ->  x  L  find0
key_bit    1     ->  y  L  find1
key_bit    %     ->  %  L  matched
find0      :     ->  :  R  cand0
find0      *     ->  *  L  find0
find1      :     ->  :  R  cand1
find1      *     ->  *  L  find1
cand0      x,y   ->  *  R  cand0
cand0      0     ->  x  R  back_to_key
cand0      1     ->  1  L  mismatch
cand1      x,y   ->  *  R  cand1
cand1      1     ->  y  R  back_to_key
cand1      0     ->  0  L  mismatch
back_to_key |    ->  |  R  key_bit
back_to_key *    ->  *  R  back_to_key

# 4. No match: unmark, try the next rule. No rules left: halt.
mismatch   x     ->  0  L  mismatch
mismatch   y     ->  1  L  mismatch
mismatch   :     ->  ;  R  next_rule
mismatch   *     ->  *  L  mismatch
next_rule  ;     ->  :  R  clear_key
next_rule  |     ->  |  R  tidy
next_rule  *     ->  *  R  next_rule
clear_key  |     ->  |  R  unmark_key
clear_key  *     ->  *  R  clear_key
unmark_key x     ->  0  R  unmark_key
unmark_key y     ->  1  R  unmark_key
unmark_key %     ->  %  L  to_key
unmark_key *     ->  *  R  unmark_key
tidy       x     ->  0  R  tidy
tidy       y     ->  1  R  tidy
tidy       %     ->  %  L  halt
tidy       *     ->  *  R  tidy

# 5. A match: do what it says. First, write the symbol.
matched    :     ->  :  R  get_write
matched    *     ->  *  L  matched
get_write  x,y   ->  *  R  get_write
get_write  0     ->  x  R  write0
get_write  1     ->  y  R  write1
write0     A,B   ->  A  L  to_move
write0     *     ->  *  R  write0
write1     A,B   ->  B  L  to_move
write1     *     ->  *  R  write1

# 6. Then move the head.
to_move    :     ->  :  R  get_move
to_move    *     ->  *  L  to_move
get_move   x,y   ->  *  R  get_move
get_move   <     ->  {  R  go_left
get_move   >     ->  }  R  go_right
go_left    A     ->  a  L  land
go_left    B     ->  b  L  land
go_left    *     ->  *  R  go_left
land       a     ->  A  L  to_next
land       b     ->  B  L  to_next
land       %     ->  %  L  fell_off
go_right   A     ->  a  R  land_right
go_right   B     ->  b  R  land_right
go_right   *     ->  *  R  go_right
land_right a,_   ->  A  L  to_next
land_right b     ->  B  L  to_next

# 7. Copy the next state into the state bits, bit by bit.
to_next    :     ->  :  R  get_next
to_next    *     ->  *  L  to_next
get_next   x,y,{,}  ->  *  R  get_next
get_next   0     ->  x  R  put0
get_next   1     ->  y  R  put1
get_next   ;,|   ->  *  L  finish
put0       |     ->  |  R  put0_key
put0       *     ->  *  R  put0
put1       |     ->  |  R  put1_key
put1       *     ->  *  R  put1
put0_key   0,1   ->  *  R  put0_key
put0_key   x,y   ->  0  L  to_next
put1_key   0,1   ->  *  R  put1_key
put1_key   x,y   ->  1  L  to_next

# 8. Clean up, empty the slot, go back to the start.
finish     x     ->  0  L  finish
finish     y     ->  1  L  finish
finish     {     ->  <  L  finish
finish     }     ->  >  L  finish
finish     :     ->  ;  R  to_slot
to_slot    |     ->  |  R  slot_key
to_slot    *     ->  *  R  to_slot
slot_key   0,1   ->  *  R  slot_key
slot_key   x,y   ->  .  L  rewind
rewind     $     ->  $  R  start
rewind     *     ->  *  L  rewind
