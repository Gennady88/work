export interface ExcelCellObject {
    id: string;
    title: string;
    width: number;
    style?: {
        /**
         * @property {number} number\
         * 0: General - General
         * 1: Decimal - 0
         * 2: Decimal - 0.00
         * 3: Decimal - #,##0
         * 4: Decimal - #,##0.00
         * 5: Currency - $#,##0_);($#,##0)
         * 6: Currency - $#,##0_);[Red]($#,##0)
         * 7: Currency - $#,##0.00_);($#,##0.00)
         * 8: Currency - $#,##0.00_);[Red]($#,##0.00)
         * 9: Percentage - 0%
         * 10: Percentage - 0.00%
         * 11: Scientific - 0.00E+00
         * 12: Fraction - # ?/?
         * 13: Fraction - # ??/??
         * 14: Date - m/d/yyyy
         * 15: Date - d-mmm-yy
         * 16: Date - d-mmm
         * 17: Date - mmm-yy
         * 18: Time - h:mm AM/PM
         * 19: Time - h:mm:ss AM/PM
         * 20: Time - h:mm
         * 21: Time - h:mm:ss
         * 22: Time - m/d/yyyy h:mm
         * 37: Accounting - #,##0_);(#,##0)
         * 38: Accounting - #,##0_);[Red](#,##0)
         * 39: Accounting - #,##0.00_);(#,##0.00)
         * 40: Accounting - #,##0.00_);[Red](#,##0.00)
         * 41: Accounting - _(* #,##0_);_(* (#,##0);_(* "-"_);_(@_)
         * 42: Accounting - _($* #,##0_);_($* (#,##0);_($* "-"_);_(@_)
         * 43: Accounting - _(* #,##0.00_);_(* (#,##0.00);_(* "-"??_);_(@_)
         * 44: Currency   - _($* #,##0.00_);_($* (#,##0.00);_($* "-"??_);_(@_)
         */
        number: number;
    }
}