"""
Regression Test Suite Module
============================
Executes unittest verification comparing V2 ParserEngine outputs against
stored golden expected JSON results. Generates validation reports on completion.
"""

import os
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent.resolve()))

import json
import csv
import time
import unittest
from dataclasses import dataclass, asdict, field
from typing import Dict, List, Optional, Set, Tuple, Any

from config import ParserConfig
from models import ParsedQuestion
from multi_exam_parser_v2 import ParserEngine, ParserMetrics
from logger import get_logger

logger = get_logger("parser")

# Global failures collector for HTML report compilation
mismatch_failures: List[Dict[str, Any]] = []
test_timing_summary: Dict[str, float] = {}


@dataclass(slots=True)
class RegressionSummary:
    """
    Ingestion execution status and pass rate statistics.
    """
    total_files: int = 0
    passed_files: int = 0
    failed_files: int = 0
    pass_rate: float = 0.0
    total_time_ms: float = 0.0


class RegressionTestSuite(unittest.TestCase):
    """
    Dynamic regression test cases suite.
    """
    @classmethod
    def setUpClass(cls) -> None:
        cls.config = ParserConfig()
        cls.engine = ParserEngine(cls.config)
        cls.data_dir = Path(__file__).parent / "regression_data"
        cls.data_dir.mkdir(parents=True, exist_ok=True)

    def run_regression_for_file(self, pdf_path: Path, expected_json_path: Path) -> None:
        """
        Runs parsing and compares result fields against golden expected JSON records.
        """
        start_time = time.time()
        file_name = pdf_path.name
        
        # 1. Run parser
        questions, metrics = self.engine.parse_pdf(str(pdf_path.resolve()))
        
        # 2. Read expected target
        with open(expected_json_path, "r", encoding="utf-8") as f:
            expected_data = json.load(f)

        expected_questions = expected_data.get("questions", [])

        # 3. Assertions checks
        q_count_exp = len(expected_questions)
        q_count_act = len(questions)
        
        # Question count check
        if q_count_exp != q_count_act:
            fail_record = {
                "pdf": file_name,
                "q_num": 0,
                "expected": f"{q_count_exp} questions",
                "actual": f"{q_count_act} questions",
                "diff": "Question count mismatch"
            }
            mismatch_failures.append(fail_record)
            self.assertEqual(q_count_exp, q_count_act, f"Question count mismatch on {file_name}")

        # Field-by-field check
        for i, act_q in enumerate(questions):
            if i >= len(expected_questions):
                break
            
            exp_q = expected_questions[i]
            q_num = act_q.question_number

            # Check question statement
            exp_txt = exp_q.get("question", "").strip()
            act_txt = act_q.question.strip()
            if exp_txt != act_txt:
                mismatch_failures.append({
                    "pdf": file_name,
                    "q_num": q_num,
                    "expected": exp_txt[:50] + "...",
                    "actual": act_txt[:50] + "...",
                    "diff": "Question text mismatch"
                })
                self.assertEqual(exp_txt, act_txt, f"Question text mismatch on Q.{q_num} in {file_name}")

            # Check options
            exp_options = exp_q.get("options", [])
            act_options = act_q.options
            if len(exp_options) != len(act_options):
                mismatch_failures.append({
                    "pdf": file_name,
                    "q_num": q_num,
                    "expected": f"{len(exp_options)} options",
                    "actual": f"{len(act_options)} options",
                    "diff": "Options count mismatch"
                })
                self.assertEqual(len(exp_options), len(act_options), f"Options count mismatch on Q.{q_num}")

            # Check answer letter
            exp_ans = exp_q.get("answer", "").upper()
            act_ans = act_q.answer.upper()
            if exp_ans != act_ans:
                mismatch_failures.append({
                    "pdf": file_name,
                    "q_num": q_num,
                    "expected": f"Answer: {exp_ans}",
                    "actual": f"Answer: {act_ans}",
                    "diff": "Correct answer mismatch"
                })
                self.assertEqual(exp_ans, act_ans, f"Correct answer mismatch on Q.{q_num} in {file_name}")

        test_timing_summary[file_name] = (time.time() - start_time) * 1000.0


# Dynamically generate test methods for every PDF / expected JSON pair
def discover_and_bind_tests() -> None:
    data_dir = Path(__file__).parent / "regression_data"
    if not data_dir.exists():
        return

    expected_files = list(data_dir.glob("**/*.expected.json"))
    for exp_path in expected_files:
        pdf_path = exp_path.parent / (exp_path.name.replace(".expected.json", ".pdf"))
        if pdf_path.exists():
            test_name = f"test_regression_{pdf_path.stem.replace(' ', '_').replace('-', '_')}"
            
            # Closure function binding target variables
            def make_test_method(p=pdf_path, e=exp_path):
                return lambda self: self.run_regression_for_file(p, e)

            setattr(RegressionTestSuite, test_name, make_test_method())


# Auto-discover tests on import
discover_and_bind_tests()


def generate_reports(summary: RegressionSummary) -> None:
    """
    Compiles final CSV, JSON, and premium HTML dashboards reports.
    """
    root_path = Path(__file__).parent.parent
    
    # 1. JSON summary
    summary_path = root_path / "regression_summary.json"
    with open(summary_path, "w", encoding="utf-8") as f:
        json.dump(asdict(summary), f, indent=2)

    # 2. CSV failures
    csv_path = root_path / "regression_results.csv"
    with open(csv_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(["PDF Source", "Question Number", "Expected Value", "Actual Value", "Difference"])
        for fail in mismatch_failures:
            writer.writerow([fail["pdf"], fail["q_num"], fail["expected"], fail["actual"], fail["diff"]])

    # 3. HTML Dashboard
    html_path = root_path / "regression_report.html"
    
    mismatch_rows = []
    for f in mismatch_failures:
        mismatch_rows.append(f"""
        <tr>
            <td>{f['pdf']}</td>
            <td>Q.{f['q_num']}</td>
            <td><code>{f['expected']}</code></td>
            <td><code>{f['actual']}</code></td>
            <td class="diff-msg">{f['diff']}</td>
        </tr>
        """)

    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <title>V2 Parser Regression Test Suite Report</title>
        <style>
            body {{ font-family: 'Inter', sans-serif; background-color: #fafafa; color: #333; padding: 40px; }}
            h1 {{ color: #111; }}
            .stats {{ display: flex; gap: 20px; margin-bottom: 40px; }}
            .card {{ background-color: white; border-radius: 8px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); flex: 1; border: 1px solid #ddd; }}
            .card h3 {{ margin: 0 0 10px 0; font-size: 14px; text-transform: uppercase; color: #777; }}
            .card .val {{ font-size: 28px; font-weight: bold; color: #111; }}
            .card.fail-card {{ border-left: 4px solid #ef4444; }}
            .card.pass-card {{ border-left: 4px solid #10b981; }}
            table {{ width: 100%; border-collapse: collapse; background-color: white; border-radius: 8px; border: 1px solid #ddd; overflow: hidden; }}
            th, td {{ padding: 12px; text-align: left; border-bottom: 1px solid #eee; }}
            th {{ background-color: #f5f5f5; color: #555; font-weight: 600; }}
            .diff-msg {{ color: #ef4444; font-weight: 500; }}
        </style>
    </head>
    <body>
        <h1>Regression Verification Report</h1>
        <div class="stats">
            <div class="card pass-card">
                <h3>Pass Rate</h3>
                <div class="val">{summary.pass_rate:.1f}%</div>
            </div>
            <div class="card">
                <h3>Total Test Runs</h3>
                <div class="val">{summary.total_files}</div>
            </div>
            <div class="card fail-card">
                <h3>Regressions Found</h3>
                <div class="val">{summary.failed_files}</div>
            </div>
        </div>
        <h2>Regression Failure Log</h2>
        <table>
            <thead>
                <tr>
                    <th>PDF File</th>
                    <th>Question</th>
                    <th>Expected</th>
                    <th>Actual</th>
                    <th>Difference Detected</th>
                </tr>
            </thead>
            <tbody>
                {"".join(mismatch_rows) if mismatch_rows else "<tr><td colspan='5'>All tests passed successfully! No regressions.</td></tr>"}
            </tbody>
        </table>
    </body>
    </html>
    """
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(html_content)
    logger.info("Regression suite dashboard reports generated.")


def main() -> None:
    """
    Executes unittest runner, evaluates stats, exports reports, and exits.
    """
    start_time = time.time()
    
    # Run tests
    suite = unittest.TestLoader().loadTestsFromTestCase(RegressionTestSuite)
    runner = unittest.TextTestRunner(verbosity=2)
    test_result = runner.run(suite)
    
    total_runs = test_result.testsRun
    failures_count = len(test_result.failures) + len(test_result.errors)
    passed_count = total_runs - failures_count
    
    pass_rate = (passed_count / total_runs * 100.0) if total_runs > 0 else 100.0
    total_time_ms = (time.time() - start_time) * 1000.0
    
    summary = RegressionSummary(
        total_files=total_runs,
        passed_files=passed_count,
        failed_files=failures_count,
        pass_rate=pass_rate,
        total_time_ms=total_time_ms
    )

    generate_reports(summary)

    # Output stats for console
    print("\n=== REGRESSION SUITE RUN SUMMARY ===")
    print(f"Total Test Runs: {total_runs}")
    print(f"Passed: {passed_count}")
    print(f"Failed (Regressions): {failures_count}")
    print(f"Overall Pass Rate: {pass_rate:.1f}%")
    print(f"Execution Time: {total_time_ms:.1f}ms")

    # Correct exit code
    if failures_count > 0:
        sys.exit(1)
    sys.exit(0)


if __name__ == "__main__":
    main()
