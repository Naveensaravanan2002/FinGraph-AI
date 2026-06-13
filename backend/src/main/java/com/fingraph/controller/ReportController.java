package com.fingraph.controller;

import com.fingraph.model.Account;
import com.fingraph.model.Alert;
import com.fingraph.model.Transaction;
import com.fingraph.service.AccountService;
import com.fingraph.service.AlertService;
import com.fingraph.service.TransactionService;
import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.properties.TextAlignment;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayOutputStream;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "*")
public class ReportController {

    private final AccountService accountService;
    private final TransactionService transactionService;
    private final AlertService alertService;

    public ReportController(AccountService accountService,
                             TransactionService transactionService,
                             AlertService alertService) {
        this.accountService = accountService;
        this.transactionService = transactionService;
        this.alertService = alertService;
    }

    @GetMapping("/account/{accountId}/pdf")
    public ResponseEntity<byte[]> generateAccountReport(
            @PathVariable String accountId,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
                LocalDateTime startDate,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
                LocalDateTime endDate) {

        try {
            Account account = accountService.getAccount(accountId);
            List<Transaction> transactions;

            if (startDate != null && endDate != null) {
                transactions = transactionService
                    .getAccountTransactionsByDateRange(
                        accountId, startDate, endDate);
            } else {
                transactions = transactionService
                    .getAccountTransactions(accountId);
            }

            List<Alert> alerts = alertService.getAlertsByAccount(accountId);

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            PdfWriter writer = new PdfWriter(baos);
            PdfDocument pdf = new PdfDocument(writer);
            Document document = new Document(pdf);

            DateTimeFormatter formatter =
                DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm");

            // Title
            document.add(new Paragraph("FINGRAPH AI — AML REPORT")
                .setFontSize(20)
                .setBold()
                .setTextAlignment(TextAlignment.CENTER));

            document.add(new Paragraph(
                "Generated: " + LocalDateTime.now().format(formatter))
                .setTextAlignment(TextAlignment.CENTER)
                .setFontSize(10));

            document.add(new Paragraph(" "));

            // Account Details
            document.add(new Paragraph("ACCOUNT DETAILS")
                .setFontSize(14).setBold());

            document.add(new Paragraph("Account ID: " + account.getAccountId()));
            document.add(new Paragraph("Owner: " + account.getOwnerName()));
            document.add(new Paragraph("Type: " + account.getAccountType()));
            document.add(new Paragraph("Status: " + account.getStatus()));
            document.add(new Paragraph(
                "Risk Score: " + account.getRiskScore() +
                " (" + account.getRiskLevel() + ")"));

            if (account.getFlagReason() != null) {
                document.add(new Paragraph(
                    "Flag Reason: " + account.getFlagReason()));
            }

            document.add(new Paragraph(" "));

            // Alerts
            document.add(new Paragraph("ALERTS (" + alerts.size() + ")")
                .setFontSize(14).setBold());

            if (!alerts.isEmpty()) {
                Table alertTable = new Table(4);
                alertTable.addHeaderCell(new Cell()
                    .add(new Paragraph("Alert ID").setBold()));
                alertTable.addHeaderCell(new Cell()
                    .add(new Paragraph("Type").setBold()));
                alertTable.addHeaderCell(new Cell()
                    .add(new Paragraph("Risk Score").setBold()));
                alertTable.addHeaderCell(new Cell()
                    .add(new Paragraph("Status").setBold()));

                for (Alert alert : alerts) {
                    alertTable.addCell(alert.getAlertId()
                        .substring(0, 8) + "...");
                    alertTable.addCell(alert.getAlertType());
                    alertTable.addCell(
                        String.valueOf(alert.getRiskScore()));
                    alertTable.addCell(alert.getStatus());
                }
                document.add(alertTable);
            } else {
                document.add(new Paragraph("No alerts found."));
            }

            document.add(new Paragraph(" "));

            // Transactions
            document.add(new Paragraph(
                "TRANSACTIONS (" + transactions.size() + ")")
                .setFontSize(14).setBold());

            if (!transactions.isEmpty()) {
                Table txTable = new Table(5);
                txTable.addHeaderCell(
                    new Cell().add(new Paragraph("TX ID").setBold()));
                txTable.addHeaderCell(
                    new Cell().add(new Paragraph("From").setBold()));
                txTable.addHeaderCell(
                    new Cell().add(new Paragraph("To").setBold()));
                txTable.addHeaderCell(
                    new Cell().add(new Paragraph("Amount").setBold()));
                txTable.addHeaderCell(
                    new Cell().add(new Paragraph("Date").setBold()));

                for (Transaction tx : transactions) {
                    txTable.addCell(tx.getTransactionId()
                        .substring(0, 8) + "...");
                    txTable.addCell(tx.getFromAccountId());
                    txTable.addCell(tx.getToAccountId());
                    txTable.addCell("₹" + String.format(
                        "%.2f", tx.getAmount()));
                    txTable.addCell(tx.getTimestamp().format(formatter));
                }
                document.add(txTable);
            } else {
                document.add(new Paragraph("No transactions found."));
            }

            document.close();

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData(
                "attachment",
                "report-" + accountId + ".pdf");

            return ResponseEntity.ok()
                .headers(headers)
                .body(baos.toByteArray());

        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
}