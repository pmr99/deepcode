const mergeSortedArray = {
  prompt: 'You are given two integer arrays, nums1 and nums2, sorted in non-decreasing order, and counts m and n. nums1 has room for all m + n values: its first m positions hold values and its remaining positions are zero placeholders. Merge nums2 into nums1 so the final values are sorted. Modify nums1 in place and do not return a new array.',
  constraints: ['nums1.length === m + n', 'nums2.length === n', '0 <= m, n', 'Both input arrays are sorted in non-decreasing order'],
  examples: [
    { name: 'Example 1 · mixed values', args: [[1, 2, 3, 0, 0, 0], 3, [2, 5, 6], 3], expected: [1, 2, 2, 3, 5, 6], target: 'arg:0' },
    { name: 'Example 2 · empty second array', args: [[1], 1, [], 0], expected: [1], target: 'arg:0' },
    { name: 'Example 3 · empty first array', args: [[0], 0, [1], 1], expected: [1], target: 'arg:0' },
  ],
  solutions: [
    {
      name: 'Straightforward · combine and sort',
      complexity: 'O((m + n) log(m + n)) time · O(m + n) space',
      explanation: 'Copy the meaningful values from nums1, combine them with nums2, sort the combined values, and write them back. Easy to reason about, but it does extra work and memory.',
      code: 'class Solution:\n    def merge(self, nums1, m, nums2, n):\n        merged = nums1[:m] + nums2\n        nums1[:] = sorted(merged)',
    },
    {
      name: 'Better · merge with a buffer',
      complexity: 'O(m + n) time · O(m + n) extra space',
      explanation: 'Walk through both sorted portions from left to right, append the smaller value to a temporary list, then copy the result into nums1.',
      code: 'class Solution:\n    def merge(self, nums1, m, nums2, n):\n        left = nums1[:m]\n        i = j = 0\n        merged = []\n        while i < m and j < n:\n            if left[i] <= nums2[j]:\n                merged.append(left[i])\n                i += 1\n            else:\n                merged.append(nums2[j])\n                j += 1\n        merged.extend(left[i:])\n        merged.extend(nums2[j:])\n        nums1[:] = merged',
    },
    {
      name: 'Optimal · merge from the back',
      complexity: 'O(m + n) time · O(1) extra space',
      explanation: 'The spare slots are at the end of nums1. Compare the largest remaining values and fill those slots from right to left, so unread nums1 values are never overwritten.',
      code: 'class Solution:\n    def merge(self, nums1, m, nums2, n):\n        i, j, write = m - 1, n - 1, m + n - 1\n        while j >= 0:\n            if i >= 0 and nums1[i] > nums2[j]:\n                nums1[write] = nums1[i]\n                i -= 1\n            else:\n                nums1[write] = nums2[j]\n                j -= 1\n            write -= 1',
    },
  ],
};

export default {
  1: mergeSortedArray,
};
