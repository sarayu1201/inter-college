"""
Multi-Exam Parser Benchmark Utility
===================================
Recursively scans target directories, executes V2 ParserEngine in parallel,
gathers processing speeds and accuracy metrics, and exports HTML/JSON/CSV reports.
Supports baseline comparison regression checks.
"""

import os
import sys
import time
import json
import csv
import argparse
from pathlib import Path
from dataclasses import dataclass, asdict
from typing import Dict, List, Optional, Tuple, Any
from concurrent.futures import ThreadPoolExecutor, as_completed

from config import ParserConfig
from multi_exam_parser_v2 import ParserEngine, ParserMetrics
from logger import get_logger

logger = get_logger("parser")


@dataclass(slots=True)
class PDFBenchmarkResult:
    """
    Benchmark profile record for a single processed PDF.
    """
    file_path: str
    publisher: str
    strategy: str
    pages: int
    questions: int
    accepted: int
    needs_review: int
    rejected: int
    duplicates: int
    average_confidence: float
    processing_time_ms: float
    qps: float
    peak_memory_mb: float
    status: str  # "success" | "failed"
    error_message: str = ""


class BenchmarkRunner:
    """
    Parallelized Benchmarking and Regression Suite runner.
    """
    def __init__(self, workers: int = 4, config: Optional[ParserConfig] = None) -> None:
        self.workers = workers
        self.config = config or ParserConfig()

    def process_single_pdf(self, pdf_path: str) -> PDFBenchmarkResult:
        """
        Parses a single PDF, measuring processing metrics.
        """
        start_time = time.time()
        file_name = Path(pdf_path).name
        logger.info(f"Benchmark starting parse run on: {file_name}")

        try:
            # Instantiate an isolated engine per thread to prevent state contamination
            engine = ParserEngine(self.config)
            questions, metrics = engine.parse_pdf(pdf_path)

            processing_time_ms = metrics.processing_time_ms
            qps = (metrics.questions_parsed / (processing_time_ms / 1000.0)) if processing_time_ms > 0 else 0.0

            return PDFBenchmarkResult(
                file_path=pdf_path,
                publisher=metrics.publisher,
                strategy=metrics.strategy,
                pages=metrics.pages_processed,
                questions=metrics.questions_parsed,
                accepted=metrics.accepted,
                needs_review=metrics.needs_review,
                rejected=metrics.rejected,
                duplicates=metrics.duplicates,
                average_confidence=metrics.average_confidence,
                processing_time_ms=processing_time_ms,
                qps=qps,
                peak_memory_mb=metrics.peak_memory_mb,
                status="success"
            )

        except Exception as e:
            logger.error(f"Benchmark run failed on {file_name}: {e}")
            return PDFBenchmarkResult(
                file_path=pdf_path,
                publisher="Unknown",
                strategy="GenericStrategy",
                pages=0,
                questions=0,
                accepted=0,
                needs_review=0,
                rejected=0,
                duplicates=0,
                average_confidence=0.0,
                processing_time_ms=(time.time() - start_time) * 1000.0,
                qps=0.0,
                peak_memory_mb=0.0,
                status="failed",
                error_message=str(e)
            )

    def scan_directory(self, dir_path: str, recursive: bool = False, publisher_filter: Optional[str] = None) -> List[str]:
        """
        Gathers list of candidate PDF paths from target folder.
        """
        pattern = "**/*.pdf" if recursive else "*.pdf"
        p = Path(dir_path)
        pdf_paths = [str(x.resolve()) for x in p.glob(pattern)]
        return pdf_paths

    def run_benchmark(self, pdf_paths: List[str]) -> List[PDFBenchmarkResult]:
        """
        Runs ThreadPoolExecutor to process target PDFs in parallel.
        """
        results: List[PDFBenchmarkResult] = []
        total = len(pdf_paths)
        
        logger.info(f"Running parallel benchmark across {total} files using {self.workers} workers.")

        with ThreadPoolExecutor(max_workers=self.workers) as executor:
            futures = {executor.submit(self.process_single_pdf, path): path for path in pdf_paths}
            
            completed = 0
            for fut in as_completed(futures):
                res = fut.result()
                results.append(res)
                completed += 1
                sys.stdout.write(f"\rProgress: {completed}/{total} files processed.")
                sys.stdout.flush()
        print("")  # New line
        return results

    def write_json(self, results: List[PDFBenchmarkResult], output_path: str) -> None:
        data = [asdict(r) for r in results]
        with open(output_path, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)

    def write_csv(self, results: List[PDFBenchmarkResult], output_path: str) -> None:
        if not results:
            return
        fields = list(asdict(results[0]).keys())
        with open(output_path, "w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=fields)
            writer.writeheader()
            for r in results:
                writer.writerow(asdict(r))

    def generate_html_report(self, results: List[PDFBenchmarkResult], output_path: str) -> None:
        """
        Generates a premium CSS HTML dashboard showing speed, accuracy, and failure stats.
        """
        total_files = len(results)
        successful_files = sum(1 for r in results if r.status == "success")
        failed_files = total_files - successful_files
        
        total_pages = sum(r.pages for r in results)
        total_questions = sum(r.questions for r in results)
        total_accepted = sum(r.accepted for r in results)
        total_review = sum(r.needs_review for r in results)
        total_rejected = sum(r.rejected for r in results)
        total_time_s = sum(r.processing_time_ms for r in results) / 1000.0
        
        avg_qps = (total_questions / total_time_s) if total_time_s > 0 else 0.0
        avg_confidence = (sum(r.average_confidence for r in results) / total_files) if total_files > 0 else 0.0

        # Build list tables
        table_rows = []
        for r in results:
            status_class = "success" if r.status == "success" else "failed"
            table_rows.append(f"""
            <tr class="{status_class}">
                <td>{Path(r.file_path).name}</td>
                <td>{r.publisher}</td>
                <td>{r.pages}</td>
                <td>{r.questions}</td>
                <td>{r.accepted}</td>
                <td>{r.needs_review}</td>
                <td>{r.rejected}</td>
                <td>{r.average_confidence:.1f}%</td>
                <td>{r.processing_time_ms:.1f}ms</td>
                <td>{r.qps:.1f}</td>
            </tr>
            """)

        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <title>Multi-Exam Parser V2 Performance Report</title>
            <style>
                body {{ font-family: 'Inter', sans-serif; background-color: #f8fafc; color: #1e293b; margin: 0; padding: 40px; }}
                h1 {{ color: #0f172a; margin-bottom: 20px; }}
                .grid {{ display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 40px; }}
                .card {{ background-color: white; padding: 20px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); border: 1px solid #e2e8f0; }}
                .card h3 {{ margin: 0 0 10px 0; color: #64748b; font-size: 14px; text-transform: uppercase; }}
                .card .val {{ font-size: 28px; font-weight: bold; color: #0f172a; }}
                table {{ width: 100%; border-collapse: collapse; background-color: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); border: 1px solid #e2e8f0; }}
                th, td {{ padding: 12px 16px; text-align: left; border-bottom: 1px solid #e2e8f0; }}
                th {{ background-color: #f1f5f9; color: #475569; font-weight: 600; }}
                tr.failed {{ background-color: #fef2f2; color: #991b1b; }}
                tr:hover {{ background-color: #f8fafc; }}
            </style>
        </head>
        <body>
            <h1>Multi-Exam Parser V2 Performance Report</h1>
            <div class="grid">
                <div class="card">
                    <h3>Total PDFs</h3>
                    <div class="val">{total_files}</div>
                </div>
                <div class="card">
                    <h3>Total Questions</h3>
                    <div class="val">{total_questions}</div>
                </div>
                <div class="card">
                    <h3>Average QPS</h3>
                    <div class="val">{avg_qps:.1f}</div>
                </div>
                <div class="card">
                    <h3>Average Confidence</h3>
                    <div class="val">{avg_confidence:.1f}%</div>
                </div>
            </div>
            <h2>Process Execution Details</h2>
            <table>
                <thead>
                    <tr>
                        <th>File Name</th>
                        <th>Publisher</th>
                        <th>Pages</th>
                        <th>Questions</th>
                        <th>Accepted</th>
                        <th>Needs Review</th>
                        <th>Rejected</th>
                        <th>Confidence</th>
                        <th>Time</th>
                        <th>QPS</th>
                    </tr>
                </thead>
                <tbody>
                    {"".join(table_rows)}
                </tbody>
            </table>
        </body>
        </html>
        """
        with open(output_path, "w", encoding="utf-8") as f:
            f.write(html_content)

    def run_regression_check(self, results: List[PDFBenchmarkResult], baseline_path: str) -> bool:
        """
        Compares active results against baseline targets, returning True if regression is found.
        """
        if not os.path.exists(baseline_path):
            logger.warning(f"Baseline file not found: {baseline_path}. Skipping regression check.")
            return False

        with open(baseline_path, "r", encoding="utf-8") as f:
            baseline_data = json.load(f)

        baseline_map = {r["file_path"]: r for r in baseline_data}
        regression_detected = False

        print("\n=== REGRESSION CHECK RESULTS ===")
        for r in results:
            base = baseline_map.get(r.file_path)
            if not base:
                continue

            # Compare question count and accuracy
            q_diff = r.questions - base["questions"]
            conf_diff = r.average_confidence - base["average_confidence"]
            
            if q_diff < 0:
                print(f"REGRESSION: {Path(r.file_path).name} lost {abs(q_diff)} questions!")
                regression_detected = True
            if conf_diff < -5.0:
                print(f"REGRESSION: {Path(r.file_path).name} confidence dropped by {abs(conf_diff):.1f}%!")
                regression_detected = True

        if not regression_detected:
            print("No regressions detected. Accuracy targets preserved.")
        return regression_detected


def main() -> None:
    parser = argparse.ArgumentParser(description="Multi-Exam Parser Benchmark Suite")
    parser.add_argument("samples_dir", type=str, help="Directory containing target PDFs")
    parser.add_argument("--recursive", action="store_true", help="Scan directory recursively")
    parser.add_argument("--workers", type=int, default=4, help="Worker threads pool size")
    parser.add_argument("--output", type=str, default="benchmark_report.html", help="HTML report output path")
    parser.add_argument("--json", type=str, default="benchmark.json", help="JSON stats output path")
    parser.add_argument("--csv", type=str, default="benchmark.csv", help="CSV stats output path")
    parser.add_argument("--baseline", type=str, default=None, help="JSON baseline comparison file")
    parser.add_argument("--fail-on-regression", action="store_true", help="Exit code 1 if regression is found")
    parser.add_argument("--publisher", type=str, default=None, help="Filter files by publisher name")

    args = parser.parse_args()

    runner = BenchmarkRunner(workers=args.workers)
    pdf_paths = runner.scan_directory(args.samples_dir, args.recursive, args.publisher)

    if not pdf_paths:
        print(f"No PDF files discovered in: {args.samples_dir}")
        sys.exit(0)

    results = runner.run_benchmark(pdf_paths)
    
    # Save reports
    runner.write_json(results, args.json)
    runner.write_csv(results, args.csv)
    runner.generate_html_report(results, args.output)
    
    print(f"\nBenchmark finished. HTML report written to: {args.output}")

    # Check regressions
    if args.baseline:
        regression = runner.run_regression_check(results, args.baseline)
        if regression and args.fail-on-regression:
            sys.exit(1)

    sys.exit(0)


if __name__ == "__main__":
    main()
