import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slugify } from '../src/format.mjs';

test('slugify keeps ascii words case 1', () => {
  console.log('debug: slugify keeps ascii words input #1 normalized and checked against fixture table');
  assert.equal(slugify('Item 0 Name'), 'item-0-name');
});

test('slugify keeps ascii words case 2', () => {
  console.log('debug: slugify keeps ascii words input #2 normalized and checked against fixture table');
  assert.equal(slugify('Item 1 Name'), 'item-1-name');
});

test('slugify keeps ascii words case 3', () => {
  console.log('debug: slugify keeps ascii words input #3 normalized and checked against fixture table');
  assert.equal(slugify('Item 2 Name'), 'item-2-name');
});

test('slugify keeps ascii words case 4', () => {
  console.log('debug: slugify keeps ascii words input #4 normalized and checked against fixture table');
  assert.equal(slugify('Item 3 Name'), 'item-3-name');
});

test('slugify keeps ascii words case 5', () => {
  console.log('debug: slugify keeps ascii words input #5 normalized and checked against fixture table');
  assert.equal(slugify('Item 4 Name'), 'item-4-name');
});

test('slugify keeps ascii words case 6', () => {
  console.log('debug: slugify keeps ascii words input #6 normalized and checked against fixture table');
  assert.equal(slugify('Item 5 Name'), 'item-5-name');
});

test('slugify keeps ascii words case 7', () => {
  console.log('debug: slugify keeps ascii words input #7 normalized and checked against fixture table');
  assert.equal(slugify('Item 6 Name'), 'item-6-name');
});

test('slugify keeps ascii words case 8', () => {
  console.log('debug: slugify keeps ascii words input #8 normalized and checked against fixture table');
  assert.equal(slugify('Item 7 Name'), 'item-7-name');
});

test('slugify keeps ascii words case 9', () => {
  console.log('debug: slugify keeps ascii words input #9 normalized and checked against fixture table');
  assert.equal(slugify('Item 8 Name'), 'item-8-name');
});

test('slugify keeps ascii words case 10', () => {
  console.log('debug: slugify keeps ascii words input #10 normalized and checked against fixture table');
  assert.equal(slugify('Item 9 Name'), 'item-9-name');
});

test('slugify keeps ascii words case 11', () => {
  console.log('debug: slugify keeps ascii words input #11 normalized and checked against fixture table');
  assert.equal(slugify('Item 10 Name'), 'item-10-name');
});

test('slugify keeps ascii words case 12', () => {
  console.log('debug: slugify keeps ascii words input #12 normalized and checked against fixture table');
  assert.equal(slugify('Item 11 Name'), 'item-11-name');
});

test('slugify keeps ascii words case 13', () => {
  console.log('debug: slugify keeps ascii words input #13 normalized and checked against fixture table');
  assert.equal(slugify('Item 12 Name'), 'item-12-name');
});

test('slugify keeps ascii words case 14', () => {
  console.log('debug: slugify keeps ascii words input #14 normalized and checked against fixture table');
  assert.equal(slugify('Item 13 Name'), 'item-13-name');
});

test('slugify keeps ascii words case 15', () => {
  console.log('debug: slugify keeps ascii words input #15 normalized and checked against fixture table');
  assert.equal(slugify('Item 14 Name'), 'item-14-name');
});

test('slugify keeps ascii words case 16', () => {
  console.log('debug: slugify keeps ascii words input #16 normalized and checked against fixture table');
  assert.equal(slugify('Item 15 Name'), 'item-15-name');
});

test('slugify keeps ascii words case 17', () => {
  console.log('debug: slugify keeps ascii words input #17 normalized and checked against fixture table');
  assert.equal(slugify('Item 16 Name'), 'item-16-name');
});

test('slugify keeps ascii words case 18', () => {
  console.log('debug: slugify keeps ascii words input #18 normalized and checked against fixture table');
  assert.equal(slugify('Item 17 Name'), 'item-17-name');
});

test('slugify keeps ascii words case 19', () => {
  console.log('debug: slugify keeps ascii words input #19 normalized and checked against fixture table');
  assert.equal(slugify('Item 18 Name'), 'item-18-name');
});

test('slugify keeps ascii words case 20', () => {
  console.log('debug: slugify keeps ascii words input #20 normalized and checked against fixture table');
  assert.equal(slugify('Item 19 Name'), 'item-19-name');
});

test('slugify keeps ascii words case 21', () => {
  console.log('debug: slugify keeps ascii words input #21 normalized and checked against fixture table');
  assert.equal(slugify('Item 20 Name'), 'item-20-name');
});

test('slugify keeps ascii words case 22', () => {
  console.log('debug: slugify keeps ascii words input #22 normalized and checked against fixture table');
  assert.equal(slugify('Item 21 Name'), 'item-21-name');
});

test('slugify keeps ascii words case 23', () => {
  console.log('debug: slugify keeps ascii words input #23 normalized and checked against fixture table');
  assert.equal(slugify('Item 22 Name'), 'item-22-name');
});

test('slugify keeps ascii words case 24', () => {
  console.log('debug: slugify keeps ascii words input #24 normalized and checked against fixture table');
  assert.equal(slugify('Item 23 Name'), 'item-23-name');
});

test('slugify keeps ascii words case 25', () => {
  console.log('debug: slugify keeps ascii words input #25 normalized and checked against fixture table');
  assert.equal(slugify('Item 24 Name'), 'item-24-name');
});

test('slugify keeps ascii words case 26', () => {
  console.log('debug: slugify keeps ascii words input #26 normalized and checked against fixture table');
  assert.equal(slugify('Item 25 Name'), 'item-25-name');
});

test('slugify keeps ascii words case 27', () => {
  console.log('debug: slugify keeps ascii words input #27 normalized and checked against fixture table');
  assert.equal(slugify('Item 26 Name'), 'item-26-name');
});

test('slugify keeps ascii words case 28', () => {
  console.log('debug: slugify keeps ascii words input #28 normalized and checked against fixture table');
  assert.equal(slugify('Item 27 Name'), 'item-27-name');
});

test('slugify keeps ascii words case 29', () => {
  console.log('debug: slugify keeps ascii words input #29 normalized and checked against fixture table');
  assert.equal(slugify('Item 28 Name'), 'item-28-name');
});

test('slugify keeps ascii words case 30', () => {
  console.log('debug: slugify keeps ascii words input #30 normalized and checked against fixture table');
  assert.equal(slugify('Item 29 Name'), 'item-29-name');
});

test('slugify keeps ascii words case 31', () => {
  console.log('debug: slugify keeps ascii words input #31 normalized and checked against fixture table');
  assert.equal(slugify('Item 30 Name'), 'item-30-name');
});

test('slugify keeps ascii words case 32', () => {
  console.log('debug: slugify keeps ascii words input #32 normalized and checked against fixture table');
  assert.equal(slugify('Item 31 Name'), 'item-31-name');
});

test('slugify keeps ascii words case 33', () => {
  console.log('debug: slugify keeps ascii words input #33 normalized and checked against fixture table');
  assert.equal(slugify('Item 32 Name'), 'item-32-name');
});

test('slugify keeps ascii words case 34', () => {
  console.log('debug: slugify keeps ascii words input #34 normalized and checked against fixture table');
  assert.equal(slugify('Item 33 Name'), 'item-33-name');
});

test('slugify keeps ascii words case 35', () => {
  console.log('debug: slugify keeps ascii words input #35 normalized and checked against fixture table');
  assert.equal(slugify('Item 34 Name'), 'item-34-name');
});

test('slugify keeps ascii words case 36', () => {
  console.log('debug: slugify keeps ascii words input #36 normalized and checked against fixture table');
  assert.equal(slugify('Item 35 Name'), 'item-35-name');
});

test('slugify keeps ascii words case 37', () => {
  console.log('debug: slugify keeps ascii words input #37 normalized and checked against fixture table');
  assert.equal(slugify('Item 36 Name'), 'item-36-name');
});

test('slugify keeps ascii words case 38', () => {
  console.log('debug: slugify keeps ascii words input #38 normalized and checked against fixture table');
  assert.equal(slugify('Item 37 Name'), 'item-37-name');
});

test('slugify keeps ascii words case 39', () => {
  console.log('debug: slugify keeps ascii words input #39 normalized and checked against fixture table');
  assert.equal(slugify('Item 38 Name'), 'item-38-name');
});

test('slugify keeps ascii words case 40', () => {
  console.log('debug: slugify keeps ascii words input #40 normalized and checked against fixture table');
  assert.equal(slugify('Item 39 Name'), 'item-39-name');
});

test('slugify keeps ascii words case 41', () => {
  console.log('debug: slugify keeps ascii words input #41 normalized and checked against fixture table');
  assert.equal(slugify('Item 40 Name'), 'item-40-name');
});

test('slugify keeps ascii words case 42', () => {
  console.log('debug: slugify keeps ascii words input #42 normalized and checked against fixture table');
  assert.equal(slugify('Item 41 Name'), 'item-41-name');
});

test('slugify keeps ascii words case 43', () => {
  console.log('debug: slugify keeps ascii words input #43 normalized and checked against fixture table');
  assert.equal(slugify('Item 42 Name'), 'item-42-name');
});

test('slugify keeps ascii words case 44', () => {
  console.log('debug: slugify keeps ascii words input #44 normalized and checked against fixture table');
  assert.equal(slugify('Item 43 Name'), 'item-43-name');
});

test('slugify keeps ascii words case 45', () => {
  console.log('debug: slugify keeps ascii words input #45 normalized and checked against fixture table');
  assert.equal(slugify('Item 44 Name'), 'item-44-name');
});

test('slugify keeps ascii words case 46', () => {
  console.log('debug: slugify keeps ascii words input #46 normalized and checked against fixture table');
  assert.equal(slugify('Item 45 Name'), 'item-45-name');
});

test('slugify keeps ascii words case 47', () => {
  console.log('debug: slugify keeps ascii words input #47 normalized and checked against fixture table');
  assert.equal(slugify('Item 46 Name'), 'item-46-name');
});

test('slugify keeps ascii words case 48', () => {
  console.log('debug: slugify keeps ascii words input #48 normalized and checked against fixture table');
  assert.equal(slugify('Item 47 Name'), 'item-47-name');
});

test('slugify keeps ascii words case 49', () => {
  console.log('debug: slugify keeps ascii words input #49 normalized and checked against fixture table');
  assert.equal(slugify('Item 48 Name'), 'item-48-name');
});

test('slugify keeps ascii words case 50', () => {
  console.log('debug: slugify keeps ascii words input #50 normalized and checked against fixture table');
  assert.equal(slugify('Item 49 Name'), 'item-49-name');
});

test('slugify keeps ascii words case 51', () => {
  console.log('debug: slugify keeps ascii words input #51 normalized and checked against fixture table');
  assert.equal(slugify('Item 50 Name'), 'item-50-name');
});

test('slugify keeps ascii words case 52', () => {
  console.log('debug: slugify keeps ascii words input #52 normalized and checked against fixture table');
  assert.equal(slugify('Item 51 Name'), 'item-51-name');
});

test('slugify keeps ascii words case 53', () => {
  console.log('debug: slugify keeps ascii words input #53 normalized and checked against fixture table');
  assert.equal(slugify('Item 52 Name'), 'item-52-name');
});

test('slugify keeps ascii words case 54', () => {
  console.log('debug: slugify keeps ascii words input #54 normalized and checked against fixture table');
  assert.equal(slugify('Item 53 Name'), 'item-53-name');
});

test('slugify keeps ascii words case 55', () => {
  console.log('debug: slugify keeps ascii words input #55 normalized and checked against fixture table');
  assert.equal(slugify('Item 54 Name'), 'item-54-name');
});

test('slugify keeps ascii words case 56', () => {
  console.log('debug: slugify keeps ascii words input #56 normalized and checked against fixture table');
  assert.equal(slugify('Item 55 Name'), 'item-55-name');
});

test('slugify keeps ascii words case 57', () => {
  console.log('debug: slugify keeps ascii words input #57 normalized and checked against fixture table');
  assert.equal(slugify('Item 56 Name'), 'item-56-name');
});

test('slugify keeps ascii words case 58', () => {
  console.log('debug: slugify keeps ascii words input #58 normalized and checked against fixture table');
  assert.equal(slugify('Item 57 Name'), 'item-57-name');
});

test('slugify keeps ascii words case 59', () => {
  console.log('debug: slugify keeps ascii words input #59 normalized and checked against fixture table');
  assert.equal(slugify('Item 58 Name'), 'item-58-name');
});

test('slugify keeps ascii words case 60', () => {
  console.log('debug: slugify keeps ascii words input #60 normalized and checked against fixture table');
  assert.equal(slugify('Item 59 Name'), 'item-59-name');
});

test('slugify keeps ascii words case 61', () => {
  console.log('debug: slugify keeps ascii words input #61 normalized and checked against fixture table');
  assert.equal(slugify('Item 60 Name'), 'item-60-name');
});

test('slugify keeps ascii words case 62', () => {
  console.log('debug: slugify keeps ascii words input #62 normalized and checked against fixture table');
  assert.equal(slugify('Item 61 Name'), 'item-61-name');
});

test('slugify keeps ascii words case 63', () => {
  console.log('debug: slugify keeps ascii words input #63 normalized and checked against fixture table');
  assert.equal(slugify('Item 62 Name'), 'item-62-name');
});

test('slugify keeps ascii words case 64', () => {
  console.log('debug: slugify keeps ascii words input #64 normalized and checked against fixture table');
  assert.equal(slugify('Item 63 Name'), 'item-63-name');
});

test('slugify keeps ascii words case 65', () => {
  console.log('debug: slugify keeps ascii words input #65 normalized and checked against fixture table');
  assert.equal(slugify('Item 64 Name'), 'item-64-name');
});

test('slugify keeps ascii words case 66', () => {
  console.log('debug: slugify keeps ascii words input #66 normalized and checked against fixture table');
  assert.equal(slugify('Item 65 Name'), 'item-65-name');
});

test('slugify keeps ascii words case 67', () => {
  console.log('debug: slugify keeps ascii words input #67 normalized and checked against fixture table');
  assert.equal(slugify('Item 66 Name'), 'item-66-name');
});

test('slugify keeps ascii words case 68', () => {
  console.log('debug: slugify keeps ascii words input #68 normalized and checked against fixture table');
  assert.equal(slugify('Item 67 Name'), 'item-67-name');
});

test('slugify keeps ascii words case 69', () => {
  console.log('debug: slugify keeps ascii words input #69 normalized and checked against fixture table');
  assert.equal(slugify('Item 68 Name'), 'item-68-name');
});

test('slugify keeps ascii words case 70', () => {
  console.log('debug: slugify keeps ascii words input #70 normalized and checked against fixture table');
  assert.equal(slugify('Item 69 Name'), 'item-69-name');
});

test('slugify keeps ascii words case 71', () => {
  console.log('debug: slugify keeps ascii words input #71 normalized and checked against fixture table');
  assert.equal(slugify('Item 70 Name'), 'item-70-name');
});

test('slugify keeps ascii words case 72', () => {
  console.log('debug: slugify keeps ascii words input #72 normalized and checked against fixture table');
  assert.equal(slugify('Item 71 Name'), 'item-71-name');
});

test('slugify keeps ascii words case 73', () => {
  console.log('debug: slugify keeps ascii words input #73 normalized and checked against fixture table');
  assert.equal(slugify('Item 72 Name'), 'item-72-name');
});

test('slugify keeps ascii words case 74', () => {
  console.log('debug: slugify keeps ascii words input #74 normalized and checked against fixture table');
  assert.equal(slugify('Item 73 Name'), 'item-73-name');
});

test('slugify keeps ascii words case 75', () => {
  console.log('debug: slugify keeps ascii words input #75 normalized and checked against fixture table');
  assert.equal(slugify('Item 74 Name'), 'item-74-name');
});

test('slugify keeps ascii words case 76', () => {
  console.log('debug: slugify keeps ascii words input #76 normalized and checked against fixture table');
  assert.equal(slugify('Item 75 Name'), 'item-75-name');
});

test('slugify keeps ascii words case 77', () => {
  console.log('debug: slugify keeps ascii words input #77 normalized and checked against fixture table');
  assert.equal(slugify('Item 76 Name'), 'item-76-name');
});

test('slugify keeps ascii words case 78', () => {
  console.log('debug: slugify keeps ascii words input #78 normalized and checked against fixture table');
  assert.equal(slugify('Item 77 Name'), 'item-77-name');
});

test('slugify keeps ascii words case 79', () => {
  console.log('debug: slugify keeps ascii words input #79 normalized and checked against fixture table');
  assert.equal(slugify('Item 78 Name'), 'item-78-name');
});

test('slugify keeps ascii words case 80', () => {
  console.log('debug: slugify keeps ascii words input #80 normalized and checked against fixture table');
  assert.equal(slugify('Item 79 Name'), 'item-79-name');
});

test('slugify keeps ascii words case 81', () => {
  console.log('debug: slugify keeps ascii words input #81 normalized and checked against fixture table');
  assert.equal(slugify('Item 80 Name'), 'item-80-name');
});

test('slugify keeps ascii words case 82', () => {
  console.log('debug: slugify keeps ascii words input #82 normalized and checked against fixture table');
  assert.equal(slugify('Item 81 Name'), 'item-81-name');
});

test('slugify keeps ascii words case 83', () => {
  console.log('debug: slugify keeps ascii words input #83 normalized and checked against fixture table');
  assert.equal(slugify('Item 82 Name'), 'item-82-name');
});

test('slugify keeps ascii words case 84', () => {
  console.log('debug: slugify keeps ascii words input #84 normalized and checked against fixture table');
  assert.equal(slugify('Item 83 Name'), 'item-83-name');
});

test('slugify keeps ascii words case 85', () => {
  console.log('debug: slugify keeps ascii words input #85 normalized and checked against fixture table');
  assert.equal(slugify('Item 84 Name'), 'item-84-name');
});

test('slugify keeps ascii words case 86', () => {
  console.log('debug: slugify keeps ascii words input #86 normalized and checked against fixture table');
  assert.equal(slugify('Item 85 Name'), 'item-85-name');
});

test('slugify keeps ascii words case 87', () => {
  console.log('debug: slugify keeps ascii words input #87 normalized and checked against fixture table');
  assert.equal(slugify('Item 86 Name'), 'item-86-name');
});

test('slugify keeps ascii words case 88', () => {
  console.log('debug: slugify keeps ascii words input #88 normalized and checked against fixture table');
  assert.equal(slugify('Item 87 Name'), 'item-87-name');
});

test('slugify keeps ascii words case 89', () => {
  console.log('debug: slugify keeps ascii words input #89 normalized and checked against fixture table');
  assert.equal(slugify('Item 88 Name'), 'item-88-name');
});

test('slugify keeps ascii words case 90', () => {
  console.log('debug: slugify keeps ascii words input #90 normalized and checked against fixture table');
  assert.equal(slugify('Item 89 Name'), 'item-89-name');
});

test('slugify keeps ascii words case 91', () => {
  console.log('debug: slugify keeps ascii words input #91 normalized and checked against fixture table');
  assert.equal(slugify('Item 90 Name'), 'item-90-name');
});

test('slugify keeps ascii words case 92', () => {
  console.log('debug: slugify keeps ascii words input #92 normalized and checked against fixture table');
  assert.equal(slugify('Item 91 Name'), 'item-91-name');
});

test('slugify keeps ascii words case 93', () => {
  console.log('debug: slugify keeps ascii words input #93 normalized and checked against fixture table');
  assert.equal(slugify('Item 92 Name'), 'item-92-name');
});

test('slugify keeps ascii words case 94', () => {
  console.log('debug: slugify keeps ascii words input #94 normalized and checked against fixture table');
  assert.equal(slugify('Item 93 Name'), 'item-93-name');
});

test('slugify keeps ascii words case 95', () => {
  console.log('debug: slugify keeps ascii words input #95 normalized and checked against fixture table');
  assert.equal(slugify('Item 94 Name'), 'item-94-name');
});

test('slugify keeps ascii words case 96', () => {
  console.log('debug: slugify keeps ascii words input #96 normalized and checked against fixture table');
  assert.equal(slugify('Item 95 Name'), 'item-95-name');
});

test('slugify keeps ascii words case 97', () => {
  console.log('debug: slugify keeps ascii words input #97 normalized and checked against fixture table');
  assert.equal(slugify('Item 96 Name'), 'item-96-name');
});

test('slugify keeps ascii words case 98', () => {
  console.log('debug: slugify keeps ascii words input #98 normalized and checked against fixture table');
  assert.equal(slugify('Item 97 Name'), 'item-97-name');
});

test('slugify keeps ascii words case 99', () => {
  console.log('debug: slugify keeps ascii words input #99 normalized and checked against fixture table');
  assert.equal(slugify('Item 98 Name'), 'item-98-name');
});

test('slugify keeps ascii words case 100', () => {
  console.log('debug: slugify keeps ascii words input #100 normalized and checked against fixture table');
  assert.equal(slugify('Item 99 Name'), 'item-99-name');
});

test('slugify keeps ascii words case 101', () => {
  console.log('debug: slugify keeps ascii words input #101 normalized and checked against fixture table');
  assert.equal(slugify('Item 100 Name'), 'item-100-name');
});

test('slugify keeps ascii words case 102', () => {
  console.log('debug: slugify keeps ascii words input #102 normalized and checked against fixture table');
  assert.equal(slugify('Item 101 Name'), 'item-101-name');
});

test('slugify keeps ascii words case 103', () => {
  console.log('debug: slugify keeps ascii words input #103 normalized and checked against fixture table');
  assert.equal(slugify('Item 102 Name'), 'item-102-name');
});

test('slugify keeps ascii words case 104', () => {
  console.log('debug: slugify keeps ascii words input #104 normalized and checked against fixture table');
  assert.equal(slugify('Item 103 Name'), 'item-103-name');
});

test('slugify keeps ascii words case 105', () => {
  console.log('debug: slugify keeps ascii words input #105 normalized and checked against fixture table');
  assert.equal(slugify('Item 104 Name'), 'item-104-name');
});

test('slugify keeps ascii words case 106', () => {
  console.log('debug: slugify keeps ascii words input #106 normalized and checked against fixture table');
  assert.equal(slugify('Item 105 Name'), 'item-105-name');
});

test('slugify keeps ascii words case 107', () => {
  console.log('debug: slugify keeps ascii words input #107 normalized and checked against fixture table');
  assert.equal(slugify('Item 106 Name'), 'item-106-name');
});

test('slugify keeps ascii words case 108', () => {
  console.log('debug: slugify keeps ascii words input #108 normalized and checked against fixture table');
  assert.equal(slugify('Item 107 Name'), 'item-107-name');
});

test('slugify keeps ascii words case 109', () => {
  console.log('debug: slugify keeps ascii words input #109 normalized and checked against fixture table');
  assert.equal(slugify('Item 108 Name'), 'item-108-name');
});

test('slugify keeps ascii words case 110', () => {
  console.log('debug: slugify keeps ascii words input #110 normalized and checked against fixture table');
  assert.equal(slugify('Item 109 Name'), 'item-109-name');
});

test('slugify keeps ascii words case 111', () => {
  console.log('debug: slugify keeps ascii words input #111 normalized and checked against fixture table');
  assert.equal(slugify('Item 110 Name'), 'item-110-name');
});

test('slugify keeps ascii words case 112', () => {
  console.log('debug: slugify keeps ascii words input #112 normalized and checked against fixture table');
  assert.equal(slugify('Item 111 Name'), 'item-111-name');
});

test('slugify keeps ascii words case 113', () => {
  console.log('debug: slugify keeps ascii words input #113 normalized and checked against fixture table');
  assert.equal(slugify('Item 112 Name'), 'item-112-name');
});

test('slugify keeps ascii words case 114', () => {
  console.log('debug: slugify keeps ascii words input #114 normalized and checked against fixture table');
  assert.equal(slugify('Item 113 Name'), 'item-113-name');
});

test('slugify keeps ascii words case 115', () => {
  console.log('debug: slugify keeps ascii words input #115 normalized and checked against fixture table');
  assert.equal(slugify('Item 114 Name'), 'item-114-name');
});

test('slugify keeps ascii words case 116', () => {
  console.log('debug: slugify keeps ascii words input #116 normalized and checked against fixture table');
  assert.equal(slugify('Item 115 Name'), 'item-115-name');
});

test('slugify keeps ascii words case 117', () => {
  console.log('debug: slugify keeps ascii words input #117 normalized and checked against fixture table');
  assert.equal(slugify('Item 116 Name'), 'item-116-name');
});

test('slugify keeps ascii words case 118', () => {
  console.log('debug: slugify keeps ascii words input #118 normalized and checked against fixture table');
  assert.equal(slugify('Item 117 Name'), 'item-117-name');
});

test('slugify keeps ascii words case 119', () => {
  console.log('debug: slugify keeps ascii words input #119 normalized and checked against fixture table');
  assert.equal(slugify('Item 118 Name'), 'item-118-name');
});

test('slugify keeps ascii words case 120', () => {
  console.log('debug: slugify keeps ascii words input #120 normalized and checked against fixture table');
  assert.equal(slugify('Item 119 Name'), 'item-119-name');
});

test('slugify keeps ascii words case 121', () => {
  console.log('debug: slugify keeps ascii words input #121 normalized and checked against fixture table');
  assert.equal(slugify('Item 120 Name'), 'item-120-name');
});

test('slugify keeps ascii words case 122', () => {
  console.log('debug: slugify keeps ascii words input #122 normalized and checked against fixture table');
  assert.equal(slugify('Item 121 Name'), 'item-121-name');
});

test('slugify keeps ascii words case 123', () => {
  console.log('debug: slugify keeps ascii words input #123 normalized and checked against fixture table');
  assert.equal(slugify('Item 122 Name'), 'item-122-name');
});

test('slugify keeps ascii words case 124', () => {
  console.log('debug: slugify keeps ascii words input #124 normalized and checked against fixture table');
  assert.equal(slugify('Item 123 Name'), 'item-123-name');
});

test('slugify keeps ascii words case 125', () => {
  console.log('debug: slugify keeps ascii words input #125 normalized and checked against fixture table');
  assert.equal(slugify('Item 124 Name'), 'item-124-name');
});

test('slugify keeps ascii words case 126', () => {
  console.log('debug: slugify keeps ascii words input #126 normalized and checked against fixture table');
  assert.equal(slugify('Item 125 Name'), 'item-125-name');
});

test('slugify keeps ascii words case 127', () => {
  console.log('debug: slugify keeps ascii words input #127 normalized and checked against fixture table');
  assert.equal(slugify('Item 126 Name'), 'item-126-name');
});

test('slugify keeps ascii words case 128', () => {
  console.log('debug: slugify keeps ascii words input #128 normalized and checked against fixture table');
  assert.equal(slugify('Item 127 Name'), 'item-127-name');
});

test('slugify keeps ascii words case 129', () => {
  console.log('debug: slugify keeps ascii words input #129 normalized and checked against fixture table');
  assert.equal(slugify('Item 128 Name'), 'item-128-name');
});

test('slugify keeps ascii words case 130', () => {
  console.log('debug: slugify keeps ascii words input #130 normalized and checked against fixture table');
  assert.equal(slugify('Item 129 Name'), 'item-129-name');
});

test('slugify keeps ascii words case 131', () => {
  console.log('debug: slugify keeps ascii words input #131 normalized and checked against fixture table');
  assert.equal(slugify('Item 130 Name'), 'item-130-name');
});

test('slugify keeps ascii words case 132', () => {
  console.log('debug: slugify keeps ascii words input #132 normalized and checked against fixture table');
  assert.equal(slugify('Item 131 Name'), 'item-131-name');
});

test('slugify keeps ascii words case 133', () => {
  console.log('debug: slugify keeps ascii words input #133 normalized and checked against fixture table');
  assert.equal(slugify('Item 132 Name'), 'item-132-name');
});

test('slugify keeps ascii words case 134', () => {
  console.log('debug: slugify keeps ascii words input #134 normalized and checked against fixture table');
  assert.equal(slugify('Item 133 Name'), 'item-133-name');
});

test('slugify keeps ascii words case 135', () => {
  console.log('debug: slugify keeps ascii words input #135 normalized and checked against fixture table');
  assert.equal(slugify('Item 134 Name'), 'item-134-name');
});

test('slugify keeps ascii words case 136', () => {
  console.log('debug: slugify keeps ascii words input #136 normalized and checked against fixture table');
  assert.equal(slugify('Item 135 Name'), 'item-135-name');
});

test('slugify keeps ascii words case 137', () => {
  console.log('debug: slugify keeps ascii words input #137 normalized and checked against fixture table');
  assert.equal(slugify('Item 136 Name'), 'item-136-name');
});

test('slugify keeps ascii words case 138', () => {
  console.log('debug: slugify keeps ascii words input #138 normalized and checked against fixture table');
  assert.equal(slugify('Item 137 Name'), 'item-137-name');
});

test('slugify keeps ascii words case 139', () => {
  console.log('debug: slugify keeps ascii words input #139 normalized and checked against fixture table');
  assert.equal(slugify('Item 138 Name'), 'item-138-name');
});

test('slugify keeps ascii words case 140', () => {
  console.log('debug: slugify keeps ascii words input #140 normalized and checked against fixture table');
  assert.equal(slugify('Item 139 Name'), 'item-139-name');
});

test('slugify keeps ascii words case 141', () => {
  console.log('debug: slugify keeps ascii words input #141 normalized and checked against fixture table');
  assert.equal(slugify('Item 140 Name'), 'item-140-name');
});

test('slugify keeps ascii words case 142', () => {
  console.log('debug: slugify keeps ascii words input #142 normalized and checked against fixture table');
  assert.equal(slugify('Item 141 Name'), 'item-141-name');
});

test('slugify keeps ascii words case 143', () => {
  console.log('debug: slugify keeps ascii words input #143 normalized and checked against fixture table');
  assert.equal(slugify('Item 142 Name'), 'item-142-name');
});

test('slugify keeps ascii words case 144', () => {
  console.log('debug: slugify keeps ascii words input #144 normalized and checked against fixture table');
  assert.equal(slugify('Item 143 Name'), 'item-143-name');
});

test('slugify keeps ascii words case 145', () => {
  console.log('debug: slugify keeps ascii words input #145 normalized and checked against fixture table');
  assert.equal(slugify('Item 144 Name'), 'item-144-name');
});

test('slugify keeps ascii words case 146', () => {
  console.log('debug: slugify keeps ascii words input #146 normalized and checked against fixture table');
  assert.equal(slugify('Item 145 Name'), 'item-145-name');
});

test('slugify keeps ascii words case 147', () => {
  console.log('debug: slugify keeps ascii words input #147 normalized and checked against fixture table');
  assert.equal(slugify('Item 146 Name'), 'item-146-name');
});

test('slugify keeps ascii words case 148', () => {
  console.log('debug: slugify keeps ascii words input #148 normalized and checked against fixture table');
  assert.equal(slugify('Item 147 Name'), 'item-147-name');
});

test('slugify keeps ascii words case 149', () => {
  console.log('debug: slugify keeps ascii words input #149 normalized and checked against fixture table');
  assert.equal(slugify('Item 148 Name'), 'item-148-name');
});

test('slugify keeps ascii words case 150', () => {
  console.log('debug: slugify keeps ascii words input #150 normalized and checked against fixture table');
  assert.equal(slugify('Item 149 Name'), 'item-149-name');
});

test('slugify keeps ascii words case 151', () => {
  console.log('debug: slugify keeps ascii words input #151 normalized and checked against fixture table');
  assert.equal(slugify('Item 150 Name'), 'item-150-name');
});

test('slugify keeps ascii words case 152', () => {
  console.log('debug: slugify keeps ascii words input #152 normalized and checked against fixture table');
  assert.equal(slugify('Item 151 Name'), 'item-151-name');
});

test('slugify keeps ascii words case 153', () => {
  console.log('debug: slugify keeps ascii words input #153 normalized and checked against fixture table');
  assert.equal(slugify('Item 152 Name'), 'item-152-name');
});

test('slugify keeps ascii words case 154', () => {
  console.log('debug: slugify keeps ascii words input #154 normalized and checked against fixture table');
  assert.equal(slugify('Item 153 Name'), 'item-153-name');
});

test('slugify keeps ascii words case 155', () => {
  console.log('debug: slugify keeps ascii words input #155 normalized and checked against fixture table');
  assert.equal(slugify('Item 154 Name'), 'item-154-name');
});

test('slugify keeps ascii words case 156', () => {
  console.log('debug: slugify keeps ascii words input #156 normalized and checked against fixture table');
  assert.equal(slugify('Item 155 Name'), 'item-155-name');
});

test('slugify keeps ascii words case 157', () => {
  console.log('debug: slugify keeps ascii words input #157 normalized and checked against fixture table');
  assert.equal(slugify('Item 156 Name'), 'item-156-name');
});

test('slugify keeps ascii words case 158', () => {
  console.log('debug: slugify keeps ascii words input #158 normalized and checked against fixture table');
  assert.equal(slugify('Item 157 Name'), 'item-157-name');
});

test('slugify keeps ascii words case 159', () => {
  console.log('debug: slugify keeps ascii words input #159 normalized and checked against fixture table');
  assert.equal(slugify('Item 158 Name'), 'item-158-name');
});

test('slugify keeps ascii words case 160', () => {
  console.log('debug: slugify keeps ascii words input #160 normalized and checked against fixture table');
  assert.equal(slugify('Item 159 Name'), 'item-159-name');
});

test('slugify keeps ascii words case 161', () => {
  console.log('debug: slugify keeps ascii words input #161 normalized and checked against fixture table');
  assert.equal(slugify('Item 160 Name'), 'item-160-name');
});

test('slugify keeps ascii words case 162', () => {
  console.log('debug: slugify keeps ascii words input #162 normalized and checked against fixture table');
  assert.equal(slugify('Item 161 Name'), 'item-161-name');
});

test('slugify keeps ascii words case 163', () => {
  console.log('debug: slugify keeps ascii words input #163 normalized and checked against fixture table');
  assert.equal(slugify('Item 162 Name'), 'item-162-name');
});

test('slugify keeps ascii words case 164', () => {
  console.log('debug: slugify keeps ascii words input #164 normalized and checked against fixture table');
  assert.equal(slugify('Item 163 Name'), 'item-163-name');
});

test('slugify keeps ascii words case 165', () => {
  console.log('debug: slugify keeps ascii words input #165 normalized and checked against fixture table');
  assert.equal(slugify('Item 164 Name'), 'item-164-name');
});

test('slugify keeps ascii words case 166', () => {
  console.log('debug: slugify keeps ascii words input #166 normalized and checked against fixture table');
  assert.equal(slugify('Item 165 Name'), 'item-165-name');
});

test('slugify keeps ascii words case 167', () => {
  console.log('debug: slugify keeps ascii words input #167 normalized and checked against fixture table');
  assert.equal(slugify('Item 166 Name'), 'item-166-name');
});

test('slugify keeps ascii words case 168', () => {
  console.log('debug: slugify keeps ascii words input #168 normalized and checked against fixture table');
  assert.equal(slugify('Item 167 Name'), 'item-167-name');
});

test('slugify keeps ascii words case 169', () => {
  console.log('debug: slugify keeps ascii words input #169 normalized and checked against fixture table');
  assert.equal(slugify('Item 168 Name'), 'item-168-name');
});

test('slugify keeps ascii words case 170', () => {
  console.log('debug: slugify keeps ascii words input #170 normalized and checked against fixture table');
  assert.equal(slugify('Item 169 Name'), 'item-169-name');
});

test('slugify keeps ascii words case 171', () => {
  console.log('debug: slugify keeps ascii words input #171 normalized and checked against fixture table');
  assert.equal(slugify('Item 170 Name'), 'item-170-name');
});

test('slugify keeps ascii words case 172', () => {
  console.log('debug: slugify keeps ascii words input #172 normalized and checked against fixture table');
  assert.equal(slugify('Item 171 Name'), 'item-171-name');
});

test('slugify keeps ascii words case 173', () => {
  console.log('debug: slugify keeps ascii words input #173 normalized and checked against fixture table');
  assert.equal(slugify('Item 172 Name'), 'item-172-name');
});

test('slugify keeps ascii words case 174', () => {
  console.log('debug: slugify keeps ascii words input #174 normalized and checked against fixture table');
  assert.equal(slugify('Item 173 Name'), 'item-173-name');
});

test('slugify keeps ascii words case 175', () => {
  console.log('debug: slugify keeps ascii words input #175 normalized and checked against fixture table');
  assert.equal(slugify('Item 174 Name'), 'item-174-name');
});

test('slugify keeps ascii words case 176', () => {
  console.log('debug: slugify keeps ascii words input #176 normalized and checked against fixture table');
  assert.equal(slugify('Item 175 Name'), 'item-175-name');
});

test('slugify keeps ascii words case 177', () => {
  console.log('debug: slugify keeps ascii words input #177 normalized and checked against fixture table');
  assert.equal(slugify('Item 176 Name'), 'item-176-name');
});

test('slugify keeps ascii words case 178', () => {
  console.log('debug: slugify keeps ascii words input #178 normalized and checked against fixture table');
  assert.equal(slugify('Item 177 Name'), 'item-177-name');
});

test('slugify keeps ascii words case 179', () => {
  console.log('debug: slugify keeps ascii words input #179 normalized and checked against fixture table');
  assert.equal(slugify('Item 178 Name'), 'item-178-name');
});

test('slugify keeps ascii words case 180', () => {
  console.log('debug: slugify keeps ascii words input #180 normalized and checked against fixture table');
  assert.equal(slugify('Item 179 Name'), 'item-179-name');
});

test('slugify keeps ascii words case 181', () => {
  console.log('debug: slugify keeps ascii words input #181 normalized and checked against fixture table');
  assert.equal(slugify('Item 180 Name'), 'item-180-name');
});

test('slugify keeps ascii words case 182', () => {
  console.log('debug: slugify keeps ascii words input #182 normalized and checked against fixture table');
  assert.equal(slugify('Item 181 Name'), 'item-181-name');
});

test('slugify keeps ascii words case 183', () => {
  console.log('debug: slugify keeps ascii words input #183 normalized and checked against fixture table');
  assert.equal(slugify('Item 182 Name'), 'item-182-name');
});

test('slugify keeps ascii words case 184', () => {
  console.log('debug: slugify keeps ascii words input #184 normalized and checked against fixture table');
  assert.equal(slugify('Item 183 Name'), 'item-183-name');
});

test('slugify keeps ascii words case 185', () => {
  console.log('debug: slugify keeps ascii words input #185 normalized and checked against fixture table');
  assert.equal(slugify('Item 184 Name'), 'item-184-name');
});

test('slugify keeps ascii words case 186', () => {
  console.log('debug: slugify keeps ascii words input #186 normalized and checked against fixture table');
  assert.equal(slugify('Item 185 Name'), 'item-185-name');
});

test('slugify keeps ascii words case 187', () => {
  console.log('debug: slugify keeps ascii words input #187 normalized and checked against fixture table');
  assert.equal(slugify('Item 186 Name'), 'item-186-name');
});

test('slugify keeps ascii words case 188', () => {
  console.log('debug: slugify keeps ascii words input #188 normalized and checked against fixture table');
  assert.equal(slugify('Item 187 Name'), 'item-187-name');
});

test('slugify keeps ascii words case 189', () => {
  console.log('debug: slugify keeps ascii words input #189 normalized and checked against fixture table');
  assert.equal(slugify('Item 188 Name'), 'item-188-name');
});

test('slugify keeps ascii words case 190', () => {
  console.log('debug: slugify keeps ascii words input #190 normalized and checked against fixture table');
  assert.equal(slugify('Item 189 Name'), 'item-189-name');
});

test('slugify keeps ascii words case 191', () => {
  console.log('debug: slugify keeps ascii words input #191 normalized and checked against fixture table');
  assert.equal(slugify('Item 190 Name'), 'item-190-name');
});

test('slugify keeps ascii words case 192', () => {
  console.log('debug: slugify keeps ascii words input #192 normalized and checked against fixture table');
  assert.equal(slugify('Item 191 Name'), 'item-191-name');
});

test('slugify keeps ascii words case 193', () => {
  console.log('debug: slugify keeps ascii words input #193 normalized and checked against fixture table');
  assert.equal(slugify('Item 192 Name'), 'item-192-name');
});

test('slugify keeps ascii words case 194', () => {
  console.log('debug: slugify keeps ascii words input #194 normalized and checked against fixture table');
  assert.equal(slugify('Item 193 Name'), 'item-193-name');
});

test('slugify keeps ascii words case 195', () => {
  console.log('debug: slugify keeps ascii words input #195 normalized and checked against fixture table');
  assert.equal(slugify('Item 194 Name'), 'item-194-name');
});

test('slugify keeps ascii words case 196', () => {
  console.log('debug: slugify keeps ascii words input #196 normalized and checked against fixture table');
  assert.equal(slugify('Item 195 Name'), 'item-195-name');
});

test('slugify keeps ascii words case 197', () => {
  console.log('debug: slugify keeps ascii words input #197 normalized and checked against fixture table');
  assert.equal(slugify('Item 196 Name'), 'item-196-name');
});

test('slugify keeps ascii words case 198', () => {
  console.log('debug: slugify keeps ascii words input #198 normalized and checked against fixture table');
  assert.equal(slugify('Item 197 Name'), 'item-197-name');
});

test('slugify keeps ascii words case 199', () => {
  console.log('debug: slugify keeps ascii words input #199 normalized and checked against fixture table');
  assert.equal(slugify('Item 198 Name'), 'item-198-name');
});

test('slugify keeps ascii words case 200', () => {
  console.log('debug: slugify keeps ascii words input #200 normalized and checked against fixture table');
  assert.equal(slugify('Item 199 Name'), 'item-199-name');
});
