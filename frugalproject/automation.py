from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait, Select
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager
import time
import os

# Initialize the driver with webdriver-manager
driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()))

# Maximize window
driver.maximize_window()

# Function to take screenshot
def take_screenshot(filename):
    driver.save_screenshot(filename)

try:
    # Automation Flow A — Negative Scenario
    print("Starting Automation Flow A — Negative Scenario")

    # 1. Launch the web page
    driver.get('file:///' + os.path.abspath('index.html'))

    # 2. Print Page URL + Page Title
    print("Page URL:", driver.current_url)
    print("Page Title:", driver.title)

    # 3. Fill the form with partial data
    driver.find_element(By.ID, 'firstName').send_keys('John')
    # Last Name skipped
    driver.find_element(By.ID, 'email').send_keys('john@example.com')
    driver.find_element(By.ID, 'phoneNumber').send_keys('+1234567890')
    driver.find_element(By.ID, 'male').click()  # Gender checked
    # Other required fields filled (assuming defaults or minimal)

    # 4. Click Submit
    submit_btn = driver.find_element(By.ID, 'submitBtn')
    submit_btn.click()

    # 5. Validate error message for missing Last Name
    WebDriverWait(driver, 10).until(EC.presence_of_element_located((By.ID, 'lastNameError')))
    error_msg = driver.find_element(By.ID, 'lastNameError').text
    print("Error message for Last Name:", error_msg)
    assert "Last Name is required" in error_msg

    # Check if fields are highlighted (assuming class 'error' is added)
    last_name_field = driver.find_element(By.ID, 'lastName')
    assert 'error' in last_name_field.get_attribute('class')

    # 6. Capture Screenshot
    take_screenshot('error-state.png')
    print("Screenshot captured: error-state.png")

    print("Flow A completed successfully")

    # Automation Flow B — Positive Scenario
    print("\nStarting Automation Flow B — Positive Scenario")

    # 1. Refill the form with all valid fields
    driver.find_element(By.ID, 'firstName').clear()
    driver.find_element(By.ID, 'firstName').send_keys('John')
    driver.find_element(By.ID, 'lastName').send_keys('Doe')
    driver.find_element(By.ID, 'email').clear()
    driver.find_element(By.ID, 'email').send_keys('john.doe@example.com')
    driver.find_element(By.ID, 'phoneNumber').clear()
    driver.find_element(By.ID, 'phoneNumber').send_keys('+1234567890')
    driver.find_element(By.ID, 'age').send_keys('25')
    driver.find_element(By.ID, 'male').click()  # Gender checked
    driver.find_element(By.ID, 'address').send_keys('123 Main St')
    # Country, State, City - select USA, California, Los Angeles
    country_select = Select(driver.find_element(By.ID, 'country'))
    country_select.select_by_visible_text('USA')
    time.sleep(1)  # Wait for state to load
    state_select = Select(driver.find_element(By.ID, 'state'))
    state_select.select_by_visible_text('California')
    time.sleep(1)  # Wait for city to load
    city_select = Select(driver.find_element(By.ID, 'city'))
    city_select.select_by_visible_text('Los Angeles')
    driver.find_element(By.ID, 'password').send_keys('StrongPass123!')
    driver.find_element(By.ID, 'confirmPassword').send_keys('StrongPass123!')
    driver.execute_script("document.getElementById('terms').checked = true; document.getElementById('terms').dispatchEvent(new Event('change'));")

    # Check if submit button is enabled
    is_disabled = driver.find_element(By.ID, 'submitBtn').get_attribute('disabled')
    print("Submit button disabled:", is_disabled)

    # 4. Submit the form
    submit_btn.click()

    # 5. Validate success message
    WebDriverWait(driver, 10).until(lambda d: d.find_element(By.ID, 'message').text != '')
    success_msg = driver.find_element(By.ID, 'message').text
    print("Success message:", success_msg)
    assert "Registration Successful!" in success_msg

    # Check if form fields are reset (first name should be empty)
    assert driver.find_element(By.ID, 'firstName').get_attribute('value') == ''

    # 6. Capture Screenshot
    take_screenshot('success-state.png')
    print("Screenshot captured: success-state.png")

    print("Flow B completed successfully")

    # Automation Flow C — Form Logic Validation
    print("\nStarting Automation Flow C — Form Logic Validation")

    # Reload the page for fresh start
    driver.get('file:///' + os.path.abspath('index.html'))

    # 1. Change Country → States dropdown should update
    country_select = Select(driver.find_element(By.ID, 'country'))
    country_select.select_by_visible_text('India')
    time.sleep(1)
    state_options = driver.find_elements(By.CSS_SELECTOR, '#state option')
    assert len(state_options) > 1  # Should have states for India
    print("States updated for India")

    # 2. Change State → Cities dropdown should update
    state_select = Select(driver.find_element(By.ID, 'state'))
    state_select.select_by_visible_text('Maharashtra')
    time.sleep(1)
    city_options = driver.find_elements(By.CSS_SELECTOR, '#city option')
    assert len(city_options) > 1  # Should have cities for Maharashtra
    print("Cities updated for Maharashtra")

    # 3. Password strength should be validated
    password_field = driver.find_element(By.ID, 'password')
    password_field.send_keys('weak')
    time.sleep(1)
    password_strength = driver.find_element(By.ID, 'passwordStrength')
    assert 'weak' in password_strength.get_attribute('class')
    password_field.clear()
    password_field.send_keys('StrongPass123!')
    time.sleep(1)
    assert 'strong' in password_strength.get_attribute('class')
    print("Password strength validation working")

    # 4. Test Wrong Confirm Password → error must appear
    confirm_password_field = driver.find_element(By.ID, 'confirmPassword')
    confirm_password_field.send_keys('DifferentPass')
    time.sleep(1)
    error_msg = driver.find_element(By.ID, 'confirmPasswordError').text
    assert "Passwords do not match" in error_msg
    print("Confirm password error shown")

    # 5. Disable submit button until all fields are valid
    submit_btn = driver.find_element(By.ID, 'submitBtn')
    assert submit_btn.get_attribute('disabled') == 'true'
    # Fill required fields
    driver.find_element(By.ID, 'firstName').send_keys('John')
    driver.find_element(By.ID, 'lastName').send_keys('Doe')
    driver.find_element(By.ID, 'email').send_keys('john@example.com')
    driver.find_element(By.ID, 'phoneNumber').send_keys('+911234567890')
    driver.find_element(By.ID, 'male').click()
    driver.find_element(By.ID, 'terms').click()
    driver.find_element(By.ID, 'confirmPassword').clear()
    driver.find_element(By.ID, 'confirmPassword').send_keys('StrongPass123!')
    driver.execute_script("document.getElementById('terms').checked = true; document.getElementById('terms').dispatchEvent(new Event('change'));")
    time.sleep(1)
    assert submit_btn.get_attribute('disabled') is None  # Should be enabled
    print("Submit button enabled when form is valid")

    print("Flow C completed successfully")

finally:
    driver.quit()

print("\nAll automation flows completed!")