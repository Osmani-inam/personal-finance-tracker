package com.inamul.financetracker.dto;

import java.util.List;
import java.util.Map;

/** Dashboard summary: totals, this month, savings rate, category and monthly trend. */
public class SummaryResponse {

    private final double totalIncome;
    private final double totalExpense;
    private final double balance;
    private final double monthIncome;
    private final double monthExpense;
    private final double savingsRate;
    private final String topExpenseCategory;
    private final Map<String, Double> expenseByCategory;
    private final List<MonthPoint> monthlyTrend;

    public SummaryResponse(double totalIncome, double totalExpense, double balance,
                           double monthIncome, double monthExpense, double savingsRate,
                           String topExpenseCategory, Map<String, Double> expenseByCategory,
                           List<MonthPoint> monthlyTrend) {
        this.totalIncome = totalIncome;
        this.totalExpense = totalExpense;
        this.balance = balance;
        this.monthIncome = monthIncome;
        this.monthExpense = monthExpense;
        this.savingsRate = savingsRate;
        this.topExpenseCategory = topExpenseCategory;
        this.expenseByCategory = expenseByCategory;
        this.monthlyTrend = monthlyTrend;
    }

    public double getTotalIncome() { return totalIncome; }
    public double getTotalExpense() { return totalExpense; }
    public double getBalance() { return balance; }
    public double getMonthIncome() { return monthIncome; }
    public double getMonthExpense() { return monthExpense; }
    public double getSavingsRate() { return savingsRate; }
    public String getTopExpenseCategory() { return topExpenseCategory; }
    public Map<String, Double> getExpenseByCategory() { return expenseByCategory; }
    public List<MonthPoint> getMonthlyTrend() { return monthlyTrend; }

    public record MonthPoint(String month, double income, double expense) {}
}
