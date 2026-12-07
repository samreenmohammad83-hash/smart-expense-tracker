type CategoryLike = { id: string; name: string; type: 'EXPENSE' | 'INCOME' };
const rules: Array<[RegExp, string, 'EXPENSE' | 'INCOME']> = [
  [/uber|ola|metro|fuel|taxi|bus/i, 'Transport', 'EXPENSE'],
  [/zomato|swiggy|cafe|restaurant|grocery|food|dinner|lunch/i, 'Food', 'EXPENSE'],
  [/amazon|flipkart|shopping|store/i, 'Shopping', 'EXPENSE'],
  [/rent|apartment|house/i, 'Housing', 'EXPENSE'],
  [/electricity|internet|water|utility|mobile bill/i, 'Utilities', 'EXPENSE'],
  [/movie|netflix|spotify|game/i, 'Entertainment', 'EXPENSE'],
  [/salary|payroll/i, 'Salary', 'INCOME'],
  [/freelance|consulting|client payment/i, 'Freelance', 'INCOME']
];
export function categorize(description: string, type: 'EXPENSE' | 'INCOME', categories: CategoryLike[]) {
  for (const [pattern, name, ruleType] of rules) {
    if (ruleType === type && pattern.test(description)) {
      const found = categories.find(c => c.name.toLowerCase() === name.toLowerCase() && c.type === type);
      if (found) return found.id;
    }
  }
  // Future ML categorizer can be injected here; use the first matching-type category as safe fallback.
  return categories.find(c => c.type === type)?.id;
}
