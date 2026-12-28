const mergeSortedArray = {
  prompt: 'You are given two integer arrays, nums1 and nums2, sorted in non-decreasing order, and counts m and n. nums1 has room for all m + n values: its first m positions hold values and its remaining positions are zero placeholders. Merge nums2 into nums1 so the final values are sorted. Modify nums1 in place and do not return a new array.',
  functionName: 'merge',
  starter: 'class Solution:\n    def merge(self, nums1, m, nums2, n):\n        # Merge nums2 into nums1 in place.\n        pass',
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
  2: {
    functionName: 'removeElement', starter: 'class Solution:\n    def removeElement(self, nums, val):\n        # Keep the values that are not val at the start of nums.\n        pass',
    prompt: 'Given an integer array nums and an integer val, remove every occurrence of val in place. Return the number k of remaining values; the first k positions of nums must contain those values. The order of the remaining values does not matter.',
    constraints: ['0 <= nums.length <= 100', '0 <= nums[i] <= 50', 'val is an integer'],
    examples: [
      { name: 'Duplicates removed', args: [[3, 2, 2, 3], 3], expected: 2, target: 'result' },
      { name: 'Keep all values', args: [[0, 1, 2, 2, 3, 0, 4, 2], 2], expected: 5, target: 'result' },
    ],
    solutions: [
      { name: 'Straightforward · build a filtered list', complexity: 'O(n) time · O(n) space', explanation: 'Collect values that differ from val, then copy them back into nums.', code: 'class Solution:\n    def removeElement(self, nums, val):\n        kept = [value for value in nums if value != val]\n        nums[:len(kept)] = kept\n        return len(kept)' },
      { name: 'Optimal · write pointer', complexity: 'O(n) time · O(1) extra space', explanation: 'Scan once and copy each kept value to the next write position.', code: 'class Solution:\n    def removeElement(self, nums, val):\n        write = 0\n        for value in nums:\n            if value != val:\n                nums[write] = value\n                write += 1\n        return write' },
    ],
  },
  3: {
    functionName: 'removeDuplicates', starter: 'class Solution:\n    def removeDuplicates(self, nums):\n        # Compact unique values at the start of nums.\n        pass',
    prompt: 'Given a non-decreasing sorted integer array nums, remove duplicates in place so each distinct value appears once. Return the number k of distinct values and leave them in sorted order in nums[:k].',
    constraints: ['1 <= nums.length <= 30000', 'nums is sorted in non-decreasing order'],
    examples: [{ name: 'Repeated values', args: [[1, 1, 2]], expected: 2 }, { name: 'Several duplicates', args: [[0, 0, 1, 1, 1, 2, 2, 3, 3, 4]], expected: 5 }],
    solutions: [
      { name: 'Straightforward · use a set', complexity: 'O(n) time · O(n) space', explanation: 'Create an ordered collection of unique values and copy it back.', code: 'class Solution:\n    def removeDuplicates(self, nums):\n        unique = sorted(set(nums))\n        nums[:len(unique)] = unique\n        return len(unique)' },
      { name: 'Optimal · two pointers', complexity: 'O(n) time · O(1) extra space', explanation: 'Because the array is sorted, a value is new exactly when it differs from the last value written.', code: 'class Solution:\n    def removeDuplicates(self, nums):\n        write = 1\n        for read in range(1, len(nums)):\n            if nums[read] != nums[write - 1]:\n                nums[write] = nums[read]\n                write += 1\n        return write' },
    ],
  },
  4: {
    functionName: 'removeDuplicates', starter: 'class Solution:\n    def removeDuplicates(self, nums):\n        # Keep at most two copies of each value.\n        pass',
    prompt: 'Given a non-decreasing sorted array nums, remove duplicates in place so each distinct value appears at most twice. Return k and leave the kept values in nums[:k], preserving their order.',
    constraints: ['1 <= nums.length <= 30000', 'nums is sorted in non-decreasing order'],
    examples: [{ name: 'Three copies', args: [[1, 1, 1, 2, 2, 3]], expected: 5 }, { name: 'Long duplicate runs', args: [[0, 0, 1, 1, 1, 1, 2, 3, 3]], expected: 7 }],
    solutions: [
      { name: 'Straightforward · count as you copy', complexity: 'O(n) time · O(n) space', explanation: 'Build a new list and append a value only while its count is below two.', code: 'class Solution:\n    def removeDuplicates(self, nums):\n        kept = []\n        for value in nums:\n            if len(kept) < 2 or value != kept[-2]:\n                kept.append(value)\n        nums[:len(kept)] = kept\n        return len(kept)' },
      { name: 'Optimal · compare with the write position', complexity: 'O(n) time · O(1) extra space', explanation: 'A sorted array may keep a value when fewer than two values have been written or it differs from the value two positions behind.', code: 'class Solution:\n    def removeDuplicates(self, nums):\n        write = 0\n        for value in nums:\n            if write < 2 or value != nums[write - 2]:\n                nums[write] = value\n                write += 1\n        return write' },
    ],
  },
  5: {
    functionName: 'majorityElement', starter: 'class Solution:\n    def majorityElement(self, nums):\n        # Return the value that appears more than n // 2 times.\n        pass',
    prompt: 'Given an integer array nums, return its majority element. The majority element appears more than floor(n / 2) times; the input guarantees that one exists.',
    constraints: ['1 <= nums.length <= 50000', 'A majority element is guaranteed'],
    examples: [{ name: 'Majority is 3', args: [[3, 2, 3]], expected: 3 }, { name: 'Majority is 2', args: [[2, 2, 1, 1, 1, 2, 2]], expected: 2 }],
    solutions: [
      { name: 'Straightforward · count values', complexity: 'O(n) time · O(n) space', explanation: 'Count each value and return one whose count exceeds half the array length.', code: 'from collections import Counter\n\nclass Solution:\n    def majorityElement(self, nums):\n        return Counter(nums).most_common(1)[0][0]' },
      { name: 'Optimal · Boyer–Moore vote', complexity: 'O(n) time · O(1) extra space', explanation: 'Pair different values off against each other. The guaranteed majority cannot be fully paired away.', code: 'class Solution:\n    def majorityElement(self, nums):\n        candidate = None\n        votes = 0\n        for value in nums:\n            if votes == 0:\n                candidate = value\n            votes += 1 if value == candidate else -1\n        return candidate' },
    ],
  },
  6: {
    functionName: 'rotate', starter: 'class Solution:\n    def rotate(self, nums, k):\n        # Rotate nums right by k positions in place.\n        pass',
    prompt: 'Rotate the integer array nums to the right by k steps. Change nums in place and use constant extra space.',
    constraints: ['1 <= nums.length <= 100000', 'k >= 0'],
    examples: [{ name: 'Rotate by three', args: [[1, 2, 3, 4, 5, 6, 7], 3], expected: [5, 6, 7, 1, 2, 3, 4], target: 'arg:0' }, { name: 'Rotate by two', args: [[-1, -100, 3, 99], 2], expected: [3, 99, -1, -100], target: 'arg:0' }],
    solutions: [
      { name: 'Straightforward · use a copy', complexity: 'O(n) time · O(n) space', explanation: 'Copy the array, then write each value to its rotated destination.', code: 'class Solution:\n    def rotate(self, nums, k):\n        n = len(nums)\n        old = nums.copy()\n        for i, value in enumerate(old):\n            nums[(i + k) % n] = value' },
      { name: 'Optimal · reverse sections', complexity: 'O(n) time · O(1) extra space', explanation: 'Reverse the whole list, then reverse the two sections to restore each section’s internal order.', code: 'class Solution:\n    def rotate(self, nums, k):\n        n = len(nums)\n        k %= n\n        nums.reverse()\n        nums[:k] = reversed(nums[:k])\n        nums[k:] = reversed(nums[k:])' },
    ],
  },
  7: {
    functionName: 'maxProfit', starter: 'class Solution:\n    def maxProfit(self, prices):\n        # Return the best profit from one buy and one later sale.\n        pass',
    prompt: 'Given the stock price on each day, choose one day to buy and a later day to sell. Return the maximum profit. If no positive profit is possible, return 0.',
    constraints: ['1 <= prices.length <= 100000', '0 <= prices[i] <= 10000'],
    examples: [{ name: 'Buy low, sell high', args: [[7, 1, 5, 3, 6, 4]], expected: 5 }, { name: 'Prices only fall', args: [[7, 6, 4, 3, 1]], expected: 0 }],
    solutions: [
      { name: 'Straightforward · try every pair', complexity: 'O(n²) time · O(1) space', explanation: 'Check every buy day with every later sell day and keep the largest difference.', code: 'class Solution:\n    def maxProfit(self, prices):\n        best = 0\n        for buy in range(len(prices)):\n            for sell in range(buy + 1, len(prices)):\n                best = max(best, prices[sell] - prices[buy])\n        return best' },
      { name: 'Optimal · track the lowest price', complexity: 'O(n) time · O(1) space', explanation: 'At each day, compare its price to the lowest price seen before it.', code: 'class Solution:\n    def maxProfit(self, prices):\n        low = float("inf")\n        best = 0\n        for price in prices:\n            low = min(low, price)\n            best = max(best, price - low)\n        return best' },
    ],
  },
  8: {
    functionName: 'maxProfit', starter: 'class Solution:\n    def maxProfit(self, prices):\n        # Sum gains across as many buy/sell pairs as you like.\n        pass',
    prompt: 'Given the price of a stock on each day, make as many buy/sell transactions as you want, but hold at most one share at a time. Return the maximum total profit.',
    constraints: ['1 <= prices.length <= 30000', '0 <= prices[i] <= 10000'],
    examples: [{ name: 'Capture each rising run', args: [[7, 1, 5, 3, 6, 4]], expected: 7 }, { name: 'Steady rise', args: [[1, 2, 3, 4, 5]], expected: 4 }, { name: 'No gains', args: [[7, 6, 4, 3, 1]], expected: 0 }],
    solutions: [
      { name: 'Straightforward · dynamic programming', complexity: 'O(n) time · O(n) space', explanation: 'Track the best profit while holding and while not holding after each day.', code: 'class Solution:\n    def maxProfit(self, prices):\n        cash, hold = 0, -prices[0]\n        for price in prices[1:]:\n            cash, hold = max(cash, hold + price), max(hold, cash - price)\n        return cash' },
      { name: 'Optimal · sum positive day-to-day gains', complexity: 'O(n) time · O(1) space', explanation: 'Every positive adjacent rise can be included in a transaction; together they equal the profit of each rising run.', code: 'class Solution:\n    def maxProfit(self, prices):\n        return sum(max(0, b - a) for a, b in zip(prices, prices[1:]))' },
    ],
  },
  9: {
    functionName: 'canJump', starter: 'class Solution:\n    def canJump(self, nums):\n        # Decide whether the last index is reachable.\n        pass',
    prompt: 'Each value in nums is the maximum distance you may jump forward from that index. Return whether you can reach the last index from index 0.',
    constraints: ['1 <= nums.length <= 10000', '0 <= nums[i] <= 100000'],
    examples: [{ name: 'Reachable', args: [[2, 3, 1, 1, 4]], expected: true }, { name: 'Blocked by zero', args: [[3, 2, 1, 0, 4]], expected: false }],
    solutions: [
      { name: 'Straightforward · search reachable positions', complexity: 'O(n²) worst case · O(n) space', explanation: 'Use dynamic programming to mark indexes reachable from any reachable earlier index.', code: 'class Solution:\n    def canJump(self, nums):\n        reachable = [False] * len(nums)\n        reachable[0] = True\n        for i in range(len(nums)):\n            if reachable[i]:\n                for j in range(i + 1, min(len(nums), i + nums[i] + 1)):\n                    reachable[j] = True\n        return reachable[-1]' },
      { name: 'Optimal · maintain farthest reach', complexity: 'O(n) time · O(1) space', explanation: 'Scan only as far as the current reachable boundary and extend that boundary at each index.', code: 'class Solution:\n    def canJump(self, nums):\n        farthest = 0\n        for i, step in enumerate(nums):\n            if i > farthest:\n                return False\n            farthest = max(farthest, i + step)\n            if farthest >= len(nums) - 1:\n                return True\n        return True' },
    ],
  },
  10: {
    functionName: 'jump', starter: 'class Solution:\n    def jump(self, nums):\n        # Return the fewest jumps needed to reach the last index.\n        pass',
    prompt: 'Each value is the maximum forward jump length from that index. Return the minimum number of jumps needed to reach the last index. The input guarantees the end is reachable.',
    constraints: ['2 <= nums.length <= 10000', 'The last index is reachable'],
    examples: [{ name: 'Two jumps', args: [[2, 3, 1, 1, 4]], expected: 2 }, { name: 'One direct jump', args: [[2, 3, 0, 1, 4]], expected: 2 }],
    solutions: [
      { name: 'Straightforward · dynamic programming', complexity: 'O(n²) time · O(n) space', explanation: 'For each index, relax the minimum jump count for every position it can reach.', code: 'class Solution:\n    def jump(self, nums):\n        steps = [float("inf")] * len(nums)\n        steps[0] = 0\n        for i, reach in enumerate(nums):\n            for j in range(i + 1, min(len(nums), i + reach + 1)):\n                steps[j] = min(steps[j], steps[i] + 1)\n        return steps[-1]' },
      { name: 'Optimal · greedy reachable layers', complexity: 'O(n) time · O(1) space', explanation: 'Treat indexes reachable with the same number of jumps as a layer; expand the next layer while scanning the current one.', code: 'class Solution:\n    def jump(self, nums):\n        jumps = end = farthest = 0\n        for i in range(len(nums) - 1):\n            farthest = max(farthest, i + nums[i])\n            if i == end:\n                jumps += 1\n                end = farthest\n        return jumps' },
    ],
  },
  11: {
    functionName: 'hIndex', starter: 'class Solution:\n    def hIndex(self, citations):\n        # Return the largest h with at least h papers cited h times.\n        pass',
    prompt: 'Given a researcher’s citation count for each paper, return the largest h such that at least h papers have at least h citations each.',
    constraints: ['n == citations.length', '0 <= citations[i] <= 1000'],
    examples: [{ name: 'H-index is three', args: [[3, 0, 6, 1, 5]], expected: 3 }, { name: 'No citations', args: [[0, 0]], expected: 0 }],
    solutions: [
      { name: 'Straightforward · sort and scan', complexity: 'O(n log n) time · O(n) space', explanation: 'Sort citation counts descending and find the first position where citations fall below the number of papers considered.', code: 'class Solution:\n    def hIndex(self, citations):\n        for h, count in enumerate(sorted(citations, reverse=True), 1):\n            if count < h:\n                return h - 1\n        return len(citations)' },
      { name: 'Optimal · citation buckets', complexity: 'O(n) time · O(n) space', explanation: 'Counts above n can be grouped together because the h-index cannot exceed n.', code: 'class Solution:\n    def hIndex(self, citations):\n        n = len(citations)\n        buckets = [0] * (n + 1)\n        for count in citations:\n            buckets[min(count, n)] += 1\n        papers = 0\n        for h in range(n, -1, -1):\n            papers += buckets[h]\n            if papers >= h:\n                return h' },
    ],
  },
  12: {
    functionName: 'run', starter: 'class Solution:\n    def run(self, operations, values):\n        # Return results for insert, remove, and getRandom operations.\n        pass',
    prompt: 'Design a set supporting insert(value), remove(value), and getRandom(). Insert and remove should be average O(1), and getRandom should choose uniformly from current values. The example harness uses an operation list and matching argument list; return one output per operation, using None for constructor and mutating methods.',
    constraints: ['Operations are insert, remove, and getRandom', 'getRandom is called only when the set is non-empty'],
    examples: [{ name: 'Mixed operations', args: [['insert', 'remove', 'insert', 'getRandom'], [1, 2, 2, null]], expected: [true, false, true, 2] }],
    solutions: [
      { name: 'Straightforward · list membership', complexity: 'O(n) insert/remove · O(1) random', explanation: 'A list is simple but checking membership and removing a value take linear time.', code: 'import random\n\nclass RandomizedSet:\n    def __init__(self):\n        self.values = []\n    def insert(self, val):\n        if val in self.values: return False\n        self.values.append(val)\n        return True\n    def remove(self, val):\n        if val not in self.values: return False\n        self.values.remove(val)\n        return True\n    def getRandom(self):\n        return random.choice(self.values)' },
      { name: 'Optimal · list plus index map', complexity: 'O(1) average for all operations', explanation: 'Map each value to its list index. Remove by swapping with the final list item, so no shifting is needed.', code: 'import random\n\nclass RandomizedSet:\n    def __init__(self):\n        self.values, self.index = [], {}\n    def insert(self, val):\n        if val in self.index: return False\n        self.index[val] = len(self.values)\n        self.values.append(val)\n        return True\n    def remove(self, val):\n        if val not in self.index: return False\n        i = self.index.pop(val)\n        last = self.values.pop()\n        if i < len(self.values):\n            self.values[i] = last\n            self.index[last] = i\n        return True\n    def getRandom(self):\n        return random.choice(self.values)' },
    ],
  },
  13: {
    functionName: 'productExceptSelf', starter: 'class Solution:\n    def productExceptSelf(self, nums):\n        # Return products without using division.\n        pass',
    prompt: 'Return an array where each position contains the product of every input value except the value at that position. Do not use division; target O(n) time.',
    constraints: ['2 <= nums.length <= 100000', 'Products fit in a signed 32-bit integer'],
    examples: [{ name: 'Positive values', args: [[1, 2, 3, 4]], expected: [24, 12, 8, 6] }, { name: 'Contains zero', args: [[-1, 1, 0, -3, 3]], expected: [0, 0, 9, 0, 0] }],
    solutions: [
      { name: 'Straightforward · prefix and suffix arrays', complexity: 'O(n) time · O(n) extra space', explanation: 'Store prefix products and multiply by suffix products.', code: 'class Solution:\n    def productExceptSelf(self, nums):\n        n = len(nums)\n        left, right = [1] * n, [1] * n\n        for i in range(1, n): left[i] = left[i - 1] * nums[i - 1]\n        for i in range(n - 2, -1, -1): right[i] = right[i + 1] * nums[i + 1]\n        return [left[i] * right[i] for i in range(n)]' },
      { name: 'Optimal · reuse the output array', complexity: 'O(n) time · O(1) extra space', explanation: 'Write prefix products into the output, then multiply by a running suffix product.', code: 'class Solution:\n    def productExceptSelf(self, nums):\n        out = [1] * len(nums)\n        for i in range(1, len(nums)): out[i] = out[i - 1] * nums[i - 1]\n        suffix = 1\n        for i in range(len(nums) - 1, -1, -1):\n            out[i] *= suffix\n            suffix *= nums[i]\n        return out' },
    ],
  },
  14: {
    functionName: 'canCompleteCircuit', starter: 'class Solution:\n    def canCompleteCircuit(self, gas, cost):\n        # Return a valid starting station, or -1.\n        pass',
    prompt: 'There are gas stations arranged in a circle. gas[i] is fuel available at station i and cost[i] is fuel needed to reach the next station. Return a starting index that completes the circuit, or -1 if impossible. The answer is unique when one exists.',
    constraints: ['n == gas.length == cost.length', '1 <= n <= 100000'],
    examples: [{ name: 'Start at station three', args: [[1, 2, 3, 4, 5], [3, 4, 5, 1, 2]], expected: 3 }, { name: 'Circuit is impossible', args: [[2, 3, 4], [3, 4, 3]], expected: -1 }],
    solutions: [
      { name: 'Straightforward · simulate each start', complexity: 'O(n²) time · O(1) space', explanation: 'Try every station and simulate the complete trip until fuel becomes negative.', code: 'class Solution:\n    def canCompleteCircuit(self, gas, cost):\n        n = len(gas)\n        for start in range(n):\n            fuel = 0\n            for step in range(n):\n                i = (start + step) % n\n                fuel += gas[i] - cost[i]\n                if fuel < 0: break\n            else: return start\n        return -1' },
      { name: 'Optimal · reset after a deficit', complexity: 'O(n) time · O(1) space', explanation: 'If a running segment loses fuel, none of its stations can be a valid start. Reset the candidate to the next station.', code: 'class Solution:\n    def canCompleteCircuit(self, gas, cost):\n        if sum(gas) < sum(cost): return -1\n        start = tank = 0\n        for i, (g, c) in enumerate(zip(gas, cost)):\n            tank += g - c\n            if tank < 0:\n                start, tank = i + 1, 0\n        return start' },
    ],
  },
  15: {
    functionName: 'candy', starter: 'class Solution:\n    def candy(self, ratings):\n        # Give each child candy while satisfying both neighbor rules.\n        pass',
    prompt: 'Each child has a rating. Give every child at least one candy, and give a child more candy than an adjacent child with a lower rating. Return the minimum total candies needed.',
    constraints: ['1 <= ratings.length <= 20000', '0 <= ratings[i] <= 20000'],
    examples: [{ name: 'Three children', args: [[1, 0, 2]], expected: 5 }, { name: 'Increasing then equal', args: [[1, 2, 2]], expected: 4 }],
    solutions: [
      { name: 'Straightforward · two passes with an array', complexity: 'O(n) time · O(n) space', explanation: 'A left-to-right pass enforces the left neighbor rule; a right-to-left pass enforces the right neighbor rule.', code: 'class Solution:\n    def candy(self, ratings):\n        candies = [1] * len(ratings)\n        for i in range(1, len(ratings)):\n            if ratings[i] > ratings[i - 1]: candies[i] = candies[i - 1] + 1\n        for i in range(len(ratings) - 2, -1, -1):\n            if ratings[i] > ratings[i + 1]: candies[i] = max(candies[i], candies[i + 1] + 1)\n        return sum(candies)' },
      { name: 'Optimal · mountain slopes', complexity: 'O(n) time · O(1) extra space', explanation: 'Count the rising and falling lengths between equal or turning points and account for the taller side at each peak.', code: 'class Solution:\n    def candy(self, ratings):\n        total = up = down = peak = 0\n        for i in range(1, len(ratings)):\n            if ratings[i] > ratings[i - 1]:\n                up, peak, down = up + 1, up + 1, 0\n                total += 1 + up\n            elif ratings[i] == ratings[i - 1]:\n                up = peak = down = 0\n                total += 1\n            else:\n                up = 0\n                down += 1\n                total += 1 + down - (1 if peak >= down else 0)\n        return total + 1' },
    ],
  },
};
