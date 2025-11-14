import unittest
import os
import time
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from webdriver_manager.chrome import ChromeDriverManager

class QuizAppAutomation(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        service = Service(ChromeDriverManager().install())
        cls.driver = webdriver.Chrome(service=service)
        cls.driver.maximize_window()

        base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        file_path = os.path.join(base_dir, 'index.html')
        cls.app_url = f"file://{file_path}"

    def test_full_quiz_flow(self):
        driver = self.driver
        wait = WebDriverWait(driver, 10)

        print("\n=== Step 1: Verify Landing Page ===")
        driver.get(self.app_url)

        print(f"Page Title: {driver.title}")
        print(f"Current URL: {driver.current_url}")
        self.assertIn("BrainWave", driver.title)

        driver.save_screenshot("selenium/logs/1_landing_page.png")

        print("\n=== Step 2: Start Quiz ===")
        start_btn = driver.find_element(By.ID, "start-btn")
        start_btn.click()

        q_text = wait.until(EC.visibility_of_element_located((By.ID, "question-text")))
        print("Quiz Started. First Question Visible.")
        driver.save_screenshot("selenium/logs/2_quiz_start.png")

        print("\n=== Step 3: Question Navigation & Answer Selection ===")

        answers_to_select = [1, 2, 1, 0, 1, 0, 0, 0, 2, 0, 1, 1, 0, 0, 1, 0, 0, 0]

        for i, ans_index in enumerate(answers_to_select):
            print(f"Processing Question {i+1}...")

            current_q_text = driver.find_element(By.ID, "question-text").text
            print(f"Question Text: {current_q_text}")

            option_id = f"opt-{ans_index}"
            option_btn = wait.until(EC.element_to_be_clickable((By.ID, option_id)))

            option_btn.click()
            print(f"Selected Option ID: {option_id}")

            next_btn = driver.find_element(By.ID, "next-btn")
            next_btn.click()

            time.sleep(1)

        print("\n=== Step 4 & 5: Submit Quiz & Score Calculation ===")
        wait.until(EC.visibility_of_element_located((By.ID, "result-screen")))
        driver.save_screenshot("selenium/logs/3_results.png")

        final_score_percent = driver.find_element(By.ID, "final-score").text
        total_correct = driver.find_element(By.ID, "total-correct").text

        print(f"Final Score: {final_score_percent}%")
        print(f"Total Correct: {total_correct}")

        self.assertEqual(total_correct, "18", "Should have answered all 18 correctly")
        self.assertEqual(final_score_percent, "100", "Percentage should be 100")

    @classmethod
    def tearDownClass(cls):
        print("\nTest Completed. Closing Browser.")
        cls.driver.quit()

if __name__ == "__main__":
    if not os.path.exists("selenium/logs"):
        os.makedirs("selenium/logs")
    unittest.main()