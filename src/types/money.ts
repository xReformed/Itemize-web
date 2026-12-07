/** Money is stored as integer cents (1299 = ₱12.99, i.e. centavos) so totals never drift from float rounding. */
export type Cents = number
