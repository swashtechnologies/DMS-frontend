class NepaliDateConverter {
    constructor() {
        // BS calendar dataset
        this.bsCalendar = [
            [31, 31, 32, 31, 32, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [30, 32, 31, 32, 31, 31, 29, 30, 29, 30, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
            [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
            [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [30, 32, 31, 32, 31, 31, 29, 30, 29, 30, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
            [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [31, 31, 31, 32, 31, 31, 29, 30, 29, 30, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
            [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 31, 32, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [31, 31, 31, 32, 31, 31, 29, 30, 29, 30, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 31, 32, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [31, 31, 31, 32, 31, 31, 29, 30, 29, 30, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
            [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],

        ];

        // English Date, Non-leap: index(0), leap index(1)
        this.adCalendar = [
            [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], // Non-leap
            [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]  // Leap
        ];

        // Years exceptions
        this.adYearExceptions =
            [
                1901,
                1902,
                1905,
                1906,
                1909,
                1910,
                1913,
                1914,
                1917,
                1918,
                1921,
                1922,
                1925,
                1926,
                1929,
                1930,
                1933,
                1934,
                1937,
                1938,
                1941,
                1942,
                1945,
                1946,
                1949,
                1950,
                1953,
                1954,
                1957,
                1958,
                1961,
                1962,
                1965,
                1966,
                1969,
                1970,
                1973,
                1974,
                1977,
                1978,
                1981,
                1982,
                1985,
                1986,
                1989,
                1990,
                1993,
                1994,
                1997,
                1998,
                2001,
                2002,
                2005,
                2006,
                2009,
                2010,
                2013,
                2017,
                2018,
                2021,
                2022,
                2025,
                2026,
                2029,
                2030,

            ];

    };


    adToBs(adYear, adMonth, adDay) {

        const isLeap = this.isLeapYear(adYear);
        let adDays = 0;
        for (let i = 0; i < adMonth - 1; i++) {
            adDays += this.adCalendar[isLeap ? 1 : 0][i];
        }
        adDays += adDay;


        const adjustDays = this.adYearExceptions.includes(adYear) ? 263 : 262;
        let totalDays = adDays + adjustDays;


        const bsYear = adYear + 56;


        const cycleIndex = bsYear % this.bsCalendar.length;
        const bsYearData = this.bsCalendar[cycleIndex];


        if (!Array.isArray(bsYearData)) {
            throw new Error(`Invalid BS calendar data for year index ${cycleIndex}`);
        }

        const bsYearDays = bsYearData.reduce((a, b) => a + b, 0);


        let remainingDays = totalDays;
        let bsMonth = 1;

        if (remainingDays > bsYearDays) {
            remainingDays -= bsYearDays;
            const nextCycleIndex = (cycleIndex + 1) % this.bsCalendar.length;
            const nextYearData = this.bsCalendar[nextCycleIndex];

            if (!Array.isArray(nextYearData)) {
                throw new Error(`Invalid BS calendar data for year index ${nextCycleIndex}`);
            }

            for (bsMonth = 1; bsMonth <= 12 && remainingDays > nextYearData[bsMonth - 1]; bsMonth++) {
                remainingDays -= nextYearData[bsMonth - 1];
            }
            return {
                bsYear: bsYear + 1,
                bsMonth,
                bsDay: remainingDays
            };
        } else {
            for (bsMonth = 1; bsMonth <= 12 && remainingDays > bsYearData[bsMonth - 1]; bsMonth++) {
                remainingDays -= bsYearData[bsMonth - 1];
            }
            return {
                bsYear,
                bsMonth,
                bsDay: remainingDays + ' गते'
            };
        }
    }


    bsToAd(bsYear, bsMonth, bsDay) {
        // Get BS calendar data for this year
        const cycleIndex = bsYear % this.bsCalendar.length;
        const bsYearData = this.bsCalendar[cycleIndex];

        if (!Array.isArray(bsYearData)) {
            throw new Error(`Invalid BS calendar data for year index ${cycleIndex}`);
        }


        let totalDays = bsDay;
        for (let i = 0; i < bsMonth - 1; i++) {
            totalDays += bsYearData[i];
        }


        // check if before or after mid-april
        const isBeforeNewYear = bsMonth < 4 || (bsMonth === 4 && bsDay < 14);
        const yearOffset = isBeforeNewYear ? 57 : 56;
        let adYear = bsYear - yearOffset;


        const adjustDays = this.adYearExceptions.includes(adYear) ? 263 : 262;
        let remainingDays = totalDays - adjustDays;

        // limit :prev or next year
        if (remainingDays <= 0) {
            // Belongs to previous AD year
            adYear -= 1;
            const isPrevLeap = this.isLeapYear(adYear);
            remainingDays += this.adCalendar[isPrevLeap ? 1 : 0].reduce((a, b) => a + b, 0);
        }


        const isLeap = this.isLeapYear(adYear);
        const adMonths = this.adCalendar[isLeap ? 1 : 0];
        let adMonth = 1;

        for (adMonth = 1; adMonth <= 12 && remainingDays > adMonths[adMonth - 1]; adMonth++) {
            remainingDays -= adMonths[adMonth - 1];
        }

        return {
            adYear,
            adMonth,
            adDay: remainingDays
        };
    }


    isLeapYear(year) {
        return (year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0));
    }


    /**
     * Gets the number of days in a specific Bikram Sambat month for a given year.
     * @param {number} bsYear - The Bikram Sambat year.
     * @param {number} bsMonth - The Bikram Sambat month (1-12).
     * @returns {number} The number of days in the specified month and year.
     * @throws {Error} If the year/month data is invalid.
     */
    getDaysInBsMonth(bsYear, bsMonth) {
        if (bsMonth < 1 || bsMonth > 12) {
            throw new Error("Invalid BS Month: Must be between 1 and 12.");
        }

        // Calculate the index into the bsCalendar based on the year cycle
        // Assuming the cycle length is the length of the bsCalendar array
        const cycleLength = this.bsCalendar.length;
        // Adjusting index calculation if your cycle isn't directly bsYear % length
        // For the provided data, a simple modulo might not be right if it doesn't start at year 0/1.
        // Let's assume the bsCalendar array corresponds to years starting from a base year,
        // e.g., 1970 BS. If bsCalendar[0] is for 1970 BS, the index is (bsYear - 1970) % cycleLength.
        // *** IMPORTANT: The original code used bsYear % 139. Let's stick to that for now. ***
        // *** Adjust 1970 if your bsCalendar data starts at a different BS year ***
        const MIN_BS_YEAR = 1970; // Or whatever the first year in bsCalendar corresponds to
        if (bsYear < MIN_BS_YEAR || bsYear >= MIN_BS_YEAR + cycleLength) {
            // Handle years outside the range covered by bsCalendar if necessary
            // For now, let's assume the picker's min/max ensures it's within a valid range
            // or the modulo wraps correctly for the intended range.
            console.warn(`BS Year ${bsYear} might be outside the direct range of bsCalendar. Using modulo.`);
        }

        // Using the modulo logic from the original bsToAd/adToBs hints
        const cycleIndex = (bsYear - MIN_BS_YEAR) % cycleLength; // Ensure positive index if needed
        const yearData = this.bsCalendar[cycleIndex >= 0 ? cycleIndex : cycleIndex + cycleLength];


        if (!Array.isArray(yearData) || yearData.length !== 12) {
            // Fallback or error if data for the year is missing/invalid
            console.error(`No valid calendar data found for BS year ${bsYear} (index ${cycleIndex}).`);
            // Returning a default/average might be risky. Let's throw an error.
            // Or, if the picker limits years, this might not happen.
            // As a *temporary fallback* for safety IF data is missing, maybe return 30? Risky.
            throw new Error(`Invalid BS calendar data for year ${bsYear}`);
            // return 30; // Or provide a safe default, like 30, but this hides errors.
        }

        return yearData[bsMonth - 1]; // bsMonth is 1-based, array is 0-based
    }

    getBsMonthName(monthNumber, language = 'en') {
        const monthNames = {
            en: {
                1: 'Baishakh',
                2: 'Jestha',
                3: 'Ashadh',
                4: 'Shrawan',
                5: 'Bhadra',
                6: 'Ashwin',
                7: 'Kartik',
                8: 'Mangsir',
                9: 'Poush',
                10: 'Magh',
                11: 'Falgun',
                12: 'Chaitra'
            },
            ne: {
                1: 'बैशाख',
                2: 'जेठ',
                3: 'असार',
                4: 'श्रावण',
                5: 'भदौ',
                6: 'असोज',
                7: 'कार्तिक',
                8: 'मंसिर',
                9: 'पुष',
                10: 'माघ',
                11: 'फाल्गुन',
                12: 'चैत'
            }
        };

        if (monthNumber < 1 || monthNumber > 12) {
            throw new Error('Month number must be between 1 and 12');
        }

        return monthNames[language]?.[monthNumber] || monthNames.en[monthNumber];
    }
}

export default NepaliDateConverter;