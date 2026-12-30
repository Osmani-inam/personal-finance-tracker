package com.inamul.financetracker.service;

import com.inamul.financetracker.dto.SummaryResponse;
import com.inamul.financetracker.model.Transaction;
import com.inamul.financetracker.model.TransactionType;
import com.inamul.financetracker.repository.TransactionRepository;
import org.springframework.stereotype.Service;


import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class TransactionService {

    private final TransactionRepository repository;

    public TransactionService(TransactionRepository repository) {
        this.repository = repository;
    }

    /** All transactions, optionally filtered by type, category, month (yyyy-MM) or search text. */
    public List<Transaction> getAll(TransactionType type, String category, String month, String search) {
        return repository.findAllByOrderByDateDesc().stream()
                .filter(t -> type == null || t.getType() == type)
                .filter(t -> category == null || category.isBlank()
                        || t.getCategory().equalsIgnoreCase(category.trim()))
                .filter(t -> month == null || month.isBlank()
                        || YearMonth.from(t.getDate()).toString().equals(month.trim()))
                .filter(t -> search == null || search.isBlank()
                        || t.getTitle().toLowerCase().contains(search.trim().toLowerCase())
                        || t.getCategory().toLowerCase().contains(search.trim().toLowerCase())
                        || (t.getNotes() != null
                            && t.getNotes().toLowerCase().contains(search.trim().toLowerCase())))
                .toList();
    }

    public Transaction getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Transaction not found with id " + id));
    }

    public Transaction create(Transaction transaction) {
        transaction.setId(null);
        return repository.save(transaction);
    }

    public Transaction update(Long id, Transaction updated) {
        Transaction existing = getById(id);
        existing.setTitle(updated.getTitle());
        existing.setAmount(updated.getAmount());
        existing.setType(updated.getType());
        existing.setCategory(updated.getCategory());
        existing.setDate(updated.getDate());
        existing.setNotes(updated.getNotes());
        return repository.save(existing);
    }

    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new NoSuchElementException("Transaction not found with id " + id);
        }
        repository.deleteById(id);
    }

    public SummaryResponse getSummary() {
        List<Transaction> all = repository.findAll();
        YearMonth thisMonth = YearMonth.now();

        double totalIncome = sum(all, TransactionType.INCOME, null);
        double totalExpense = sum(all, TransactionType.EXPENSE, null);
        double monthIncome = sum(all, TransactionType.INCOME, thisMonth);
        double monthExpense = sum(all, TransactionType.EXPENSE, thisMonth);
        double savingsRate = totalIncome > 0
                ? Math.round((totalIncome - totalExpense) / totalIncome * 1000.0) / 10.0 : 0;

        Map<String, Double> expenseByCategory = all.stream()
                .filter(t -> t.getType() == TransactionType.EXPENSE)
                .collect(Collectors.groupingBy(Transaction::getCategory,
                        Collectors.summingDouble(Transaction::getAmount)))
                .entrySet().stream()
                .sorted(Map.Entry.<String, Double>comparingByValue().reversed())
                .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue,
                        (a, b) -> a, LinkedHashMap::new));

        String topCategory = expenseByCategory.isEmpty() ? null
                : expenseByCategory.keySet().iterator().next();

        // Last 6 months income vs expense, oldest first.
        List<SummaryResponse.MonthPoint> trend = new ArrayList<>();
        DateTimeFormatter label = DateTimeFormatter.ofPattern("MMM yy");
        for (int i = 5; i >= 0; i--) {
            YearMonth ym = thisMonth.minusMonths(i);
            trend.add(new SummaryResponse.MonthPoint(
                    ym.format(label), sum(all, TransactionType.INCOME, ym),
                    sum(all, TransactionType.EXPENSE, ym)));
        }

        return new SummaryResponse(totalIncome, totalExpense, totalIncome - totalExpense,
                monthIncome, monthExpense, savingsRate, topCategory, expenseByCategory, trend);
    }

    private double sum(List<Transaction> all, TransactionType type, YearMonth month) {
        return all.stream()
                .filter(t -> t.getType() == type)
                .filter(t -> month == null || YearMonth.from(t.getDate()).equals(month))
                .mapToDouble(Transaction::getAmount)
                .sum();
    }

    public static class NoSuchElementException extends RuntimeException {
        public NoSuchElementException(String message) { super(message); }
    }
}
