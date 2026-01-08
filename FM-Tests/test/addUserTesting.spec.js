import { Builder, Browser, By, until, Key } from "selenium-webdriver";
import { expect } from "chai";

describe("OrangeHRM - Selenium + Mocha (Option B)", function () {
  this.timeout(40000);

  let driver;

  const BASE_URL =
    "https://opensource-demo.orangehrmlive.com/web/index.php/auth/login";
  const USERNAME = "Admin";
  const PASSWORD = "admin123";

  const locators = {
    username: By.name("username"),
    password: By.name("password"),
    loginBtn: By.css("button[type='submit']"),

    userDropdown: By.css("span.oxd-userdropdown-tab"),
    logoutLink: By.xpath(
      "//a[contains(@href,'logout') or normalize-space()='Logout']"
    ),
  };

  async function waitVisible(locator, timeout = 12000) {
    const el = await driver.wait(until.elementLocated(locator), timeout);
    await driver.wait(until.elementIsVisible(el), timeout);
    return el;
  }

  async function waitLocated(locator, timeout = 12000) {
    return await driver.wait(until.elementLocated(locator), timeout);
  }

  async function login() {
    console.log("LOGIN: Opening login page");
    await driver.get(BASE_URL);

    console.log("LOGIN: Entering credentials");
    const u = await waitVisible(locators.username);
    const p = await waitVisible(locators.password);

    await u.clear();
    await u.sendKeys(USERNAME);

    await p.clear();
    await p.sendKeys(PASSWORD);

    console.log("LOGIN: Submitting login form");
    const btn = await waitVisible(locators.loginBtn);
    await btn.click();

    console.log("LOGIN: Validating dashboard URL");
    await driver.wait(
      until.urlIs(
        "https://opensource-demo.orangehrmlive.com/web/index.php/dashboard/index"
      ),
      15000
    );

    const currentUrl = await driver.getCurrentUrl();
    expect(currentUrl).to.equal(
      "https://opensource-demo.orangehrmlive.com/web/index.php/dashboard/index"
    );
    console.log("LOGIN: Success");
  }

  async function logout() {
    console.log("LOGOUT: Opening user dropdown");
    const dd = await waitVisible(locators.userDropdown, 12000);
    await dd.click();

    console.log("LOGOUT: Clicking Logout");
    const lo = await waitVisible(locators.logoutLink, 12000);
    await lo.click();

    console.log("LOGOUT: Validating return to login page");
    const u = await waitVisible(locators.username, 15000);
    expect(await u.isDisplayed()).to.equal(true);
    console.log("LOGOUT: Success");
  }

  before(async function () {
    driver = await new Builder().forBrowser(Browser.CHROME).build();
    await driver.manage().window().maximize();
    await driver.manage().setTimeouts({ implicit: 3000 });
  });

  beforeEach(async function () {
    await login();
  });

  afterEach(async function () {
    try {
      await logout();
    } catch (e) {
      console.log("Teardown warning: logout failed (continuing).");
    }
  });

  after(async function () {
    if (driver) await driver.quit();
  });

  it("UI_TC01 - Verify Add Employee page loads and all essential UI elements are visible", async function () {
    console.log("UI_TC01 STARTED: Verifying Add Employee page UI components");

    console.log("Navigating to PIM module");
    const pimMenu = await waitVisible(By.xpath("//span[normalize-space()='PIM']"));
    await pimMenu.click();

    console.log("Opening Add Employee page");
    const addEmployeeTab = await waitVisible(By.xpath("//a[normalize-space()='Add Employee']"));
    await addEmployeeTab.click();

    console.log("Validating Add Employee page URL");
    await driver.wait(until.urlContains("/pim/addEmployee"), 10000);

    const currentUrl = await driver.getCurrentUrl();
    expect(currentUrl).to.include("/pim/addEmployee");

    console.log("Verifying visibility of name input fields");
    const firstName = await waitVisible(By.name("firstName"));
    const middleName = await waitVisible(By.name("middleName"));
    const lastName = await waitVisible(By.name("lastName"));

    console.log("Verifying visibility of Employee ID field");
    const employeeId = await waitVisible(By.xpath("//label[normalize-space()='Employee Id']/../following-sibling::div/input"));

    console.log("Verifying presence of Photograph upload control (input may be hidden)");
    const photoUpload = await waitLocated(By.css("input[type='file']"));

    console.log("Verifying visibility of Save and Cancel buttons");
    const saveBtn = await waitVisible(By.css("button[type='submit']"));
    const cancelBtn = await waitVisible(By.xpath("//button[normalize-space()='Cancel']"));

    expect(await firstName.isDisplayed()).to.equal(true);
    expect(await middleName.isDisplayed()).to.equal(true);
    expect(await lastName.isDisplayed()).to.equal(true);
    expect(await employeeId.isDisplayed()).to.equal(true);
    expect(photoUpload).to.exist;
    expect(await saveBtn.isDisplayed()).to.equal(true);
    expect(await cancelBtn.isDisplayed()).to.equal(true);

    console.log("Verifying key inputs and buttons are enabled");
    expect(await firstName.isEnabled()).to.equal(true);
    expect(await lastName.isEnabled()).to.equal(true);
    expect(await saveBtn.isEnabled()).to.equal(true);
    expect(await cancelBtn.isEnabled()).to.equal(true);

    console.log("UI_TC01 PASSED: Add Employee page loaded correctly with all essential UI components");
  });


  it("EP_TC01 - Verify that an employee can be created with all valid input values", async function () {

  console.log("EP_TC01 STARTED: Creating employee with valid data");

  console.log("Navigating to PIM module");
  const pimMenu = await waitVisible(By.xpath("//span[normalize-space()='PIM']"));
  await pimMenu.click();

  console.log("Opening Add Employee page");
  const addEmployeeTab = await waitVisible(By.xpath("//a[normalize-space()='Add Employee']"));
  await addEmployeeTab.click();

  await driver.wait(until.urlContains("/pim/addEmployee"), 10000);

  console.log("Entering employee data");

  const firstName = await waitVisible(By.name("firstName"));
  const middleName = await waitVisible(By.name("middleName"));
  const lastName = await waitVisible(By.name("lastName"));

  await firstName.clear();
  await firstName.sendKeys("John");

  await middleName.clear();

  await lastName.clear();
  await lastName.sendKeys("Smith");

  console.log("Entering Employee ID");
  const employeeId = await waitVisible(By.xpath("//label[normalize-space()='Employee Id']/../following-sibling::div/input"));
  await employeeId.clear();
  await employeeId.sendKeys("HL329");

  console.log("Saving employee");
  const saveBtn = await waitVisible(By.css("button[type='submit']"));
  expect(await saveBtn.isEnabled()).to.equal(true);
  await saveBtn.click();

   console.log("Verifying navigation to Employee Details page");
    await driver.wait(
    until.urlContains("/pim/viewPersonalDetails"),
    15000
  );

  const currentUrl = await driver.getCurrentUrl();
  expect(currentUrl).to.include("/pim/viewPersonalDetails");

  console.log("Verifying created employee data");

  const displayedFirstName = await waitLocated(By.name("firstName"));
  const displayedLastName = await waitLocated(By.name("lastName"));

  await driver.wait(async () => {
    const v = await displayedFirstName.getAttribute("value");
    return (v || "").trim().length > 0;
  }, 15000);

  await driver.wait(async () => {
    const v = await displayedLastName.getAttribute("value");
    return (v || "").trim().length > 0;
  }, 15000);

  const firstVal = (await displayedFirstName.getAttribute("value")).trim();
  const lastVal = (await displayedLastName.getAttribute("value")).trim();

  console.log(`Displayed First Name: "${firstVal}"`);
  console.log(`Displayed Last Name: "${lastVal}"`);

  expect(firstVal).to.equal("John");
  expect(lastVal).to.equal("Smith");
});

it("EP_TC02 - Verify system prevents saving when First Name is empty and other inputs are valid", async function () {

  console.log("EP_TC02 STARTED: Validation when First Name is empty");

  console.log("Navigating to PIM module");
  const pimMenu = await waitVisible(By.xpath("//span[normalize-space()='PIM']"));
  await pimMenu.click();

  console.log("Opening Add Employee page");
  const addEmployeeTab = await waitVisible(By.xpath("//a[normalize-space()='Add Employee']"));
  await addEmployeeTab.click();

  await driver.wait(until.urlContains("/pim/addEmployee"), 10000);

  console.log("Entering employee data with EMPTY First Name");

  const firstName = await waitVisible(By.name("firstName"));
  const middleName = await waitVisible(By.name("middleName"));
  const lastName = await waitVisible(By.name("lastName"));

  await firstName.clear(); 
  await middleName.clear();
  await middleName.sendKeys("Alan");

  await lastName.clear();
  await lastName.sendKeys("Smith");

  console.log("Entering Employee ID");
  const employeeId = await waitVisible(By.xpath("//label[normalize-space()='Employee Id']/../following-sibling::div/input"));
  await employeeId.click();
  await employeeId.sendKeys(Key.CONTROL, "a");   
  await employeeId.sendKeys(Key.BACK_SPACE);     
  await employeeId.sendKeys("HL322");

  console.log("Attempting to save with empty First Name");
  const saveBtn = await waitVisible(By.css("button[type='submit']"));
  await saveBtn.click();

  console.log("Verifying validation error for First Name");

  const requiredError = await waitVisible(By.xpath("//input[@name='firstName']/ancestor::div[contains(@class,'oxd-input-group')]//span[contains(@class,'oxd-input-field-error-message') and normalize-space()='Required']"));

expect(await requiredError.isDisplayed()).to.equal(true);
expect((await requiredError.getText()).trim()).to.equal("Required");

  console.log("Verifying other fields retain entered values");

  expect(await middleName.getAttribute("value")).to.equal("Alan");
  expect(await lastName.getAttribute("value")).to.equal("Smith");
  expect(await employeeId.getAttribute("value")).to.equal("HL322");

  console.log("Clicking Save again to verify validation persists");
  await saveBtn.click();

  const requiredErrorAgain = await waitVisible(By.xpath("//input[@name='firstName']/ancestor::div[contains(@class,'oxd-input-group')]//span[text()='Required']"));
  expect(await requiredErrorAgain.isDisplayed()).to.equal(true);

  console.log("EP_TC02 PASSED: System correctly prevents saving when First Name is empty");
});


it("EP_TC03 - Verify system prevents saving when Last Name is empty and other inputs are valid", async function () {

  console.log("EP_TC03 STARTED: Validation when Last Name is empty");

  console.log("Navigating to PIM module");
  const pimMenu = await waitVisible(By.xpath("//span[normalize-space()='PIM']"));
  await pimMenu.click();

  console.log("Opening Add Employee page");
  const addEmployeeTab = await waitVisible(By.xpath("//a[normalize-space()='Add Employee']"));
  await addEmployeeTab.click();

  await driver.wait(until.urlContains("/pim/addEmployee"), 10000);

  console.log("Entering employee data with EMPTY Last Name");

  const firstName = await waitVisible(By.name("firstName"));
  const middleName = await waitVisible(By.name("middleName"));
  const lastName = await waitVisible(By.name("lastName"));

  await firstName.clear();
  await firstName.sendKeys("John");

  await middleName.clear();
  await middleName.sendKeys("Alan");

  await lastName.clear();

  console.log("Entering Employee ID");
  const employeeId = await waitVisible(By.xpath("//label[normalize-space()='Employee Id']/../following-sibling::div/input"));
  await employeeId.click();
  await employeeId.sendKeys(Key.CONTROL, "a"); 
  await employeeId.sendKeys(Key.BACK_SPACE);     
  await employeeId.sendKeys("HL324");

  console.log("Attempting to save with empty Last Name");
  const saveBtn = await waitVisible(By.css("button[type='submit']"));
  await saveBtn.click();

  console.log("Verifying validation error for Last Name");

  const requiredError = await waitVisible(
    By.xpath("//input[@name='lastName']/ancestor::div[contains(@class,'oxd-input-group')]//span[contains(@class,'oxd-input-field-error-message') and normalize-space()='Required']")
  );

  expect(await requiredError.isDisplayed()).to.equal(true);
  expect((await requiredError.getText()).trim()).to.equal("Required");

  console.log("Verifying other fields retain entered values");

  expect((await firstName.getAttribute("value")).trim()).to.equal("John");
  expect((await middleName.getAttribute("value")).trim()).to.equal("Alan");
  expect((await employeeId.getAttribute("value")).trim()).to.equal("HL324");

  console.log("Clicking Save again to verify validation persists");
  await saveBtn.click();

  const requiredErrorAgain = await waitVisible(
    By.xpath("//input[@name='lastName']/ancestor::div[contains(@class,'oxd-input-group')]//span[contains(@class,'oxd-input-field-error-message') and normalize-space()='Required']")
  );
  expect(await requiredErrorAgain.isDisplayed()).to.equal(true);

  console.log("EP_TC03 PASSED: System correctly prevents saving when Last Name is empty");
});

it("EP_TC04 - Verify system prevents saving when Employee ID has invalid input value", async function () {

  console.log("EP_TC04 STARTED: Validation when Employee ID is invalid");

  console.log("Navigating to PIM module");
  const pimMenu = await waitVisible(By.xpath("//span[normalize-space()='PIM']"));
  await pimMenu.click();

  console.log("Opening Add Employee page");
  const addEmployeeTab = await waitVisible(By.xpath("//a[normalize-space()='Add Employee']"));
  await addEmployeeTab.click();

  await driver.wait(until.urlContains("/pim/addEmployee"), 10000);

  console.log("Entering employee data with INVALID Employee ID");

  const firstName = await waitVisible(By.name("firstName"));
  const middleName = await waitVisible(By.name("middleName"));
  const lastName = await waitVisible(By.name("lastName"));

  await firstName.clear();
  await firstName.sendKeys("John");

  await middleName.clear();
  await middleName.sendKeys("Alan");

  await lastName.clear();
  await lastName.sendKeys("Smith");

  console.log("Entering invalid Employee ID");
  const employeeId = await waitVisible(By.xpath("//label[normalize-space()='Employee Id']/../following-sibling::div/input"));

  await employeeId.click();
  await employeeId.sendKeys(Key.CONTROL, "a");
  await employeeId.sendKeys(Key.BACK_SPACE);
  await employeeId.sendKeys("##HL323");

  console.log("Attempting to save with invalid Employee ID");
  const saveBtn = await waitVisible(By.css("button[type='submit']"));
  await saveBtn.click();

  const successToasts = await driver.findElements(By.xpath("//p[contains(@class,'oxd-text') and normalize-space()='Successfully Saved']"));
  expect(successToasts.length).to.equal(0);

  const currentUrl = await driver.getCurrentUrl();
  expect(currentUrl).to.include("/pim/addEmployee");

  console.log("Verifying other fields retain entered values");

  expect((await firstName.getAttribute("value")).trim()).to.equal("John");
  expect((await middleName.getAttribute("value")).trim()).to.equal("Alan");
  expect((await lastName.getAttribute("value")).trim()).to.equal("Smith");
  console.log("EP_TC04 PASSED: System correctly handled invalid Employee ID");

});

it("BVA_TC01 - Verify behavior when all input fields are empty (0 characters)", async function () {

  console.log("BVA_TC01 STARTED: Boundary Value Analysis - all fields empty");

  console.log("Waiting for side menu to load");
  await waitVisible(By.css("aside.oxd-sidepanel"), 15000);

  console.log("Navigating to PIM module");
  const pimMenu = await waitVisible(By.xpath("//span[normalize-space()='PIM']"));
  await pimMenu.click();

  console.log("Opening Add Employee page");
  const addEmployeeTab = await waitVisible(By.xpath("//a[normalize-space()='Add Employee']"));
  await addEmployeeTab.click();

  await driver.wait(until.urlContains("/pim/addEmployee"), 10000);

  console.log("Ensuring all fields are empty");

  const firstName = await waitVisible(By.name("firstName"));
  const middleName = await waitVisible(By.name("middleName"));
  const lastName = await waitVisible(By.name("lastName"));
  const employeeId = await waitVisible(
    By.xpath("//label[normalize-space()='Employee Id']/../following-sibling::div/input")
  );

  await firstName.clear();
  await middleName.clear();
  await lastName.clear();

  await employeeId.click();
  await employeeId.sendKeys(Key.CONTROL, "a");
  await employeeId.sendKeys(Key.BACK_SPACE);

  console.log("Clicking Save with all fields empty");
  const saveBtn = await waitVisible(By.css("button[type='submit']"));
  await saveBtn.click();

  console.log("Verifying validation errors for mandatory fields (First Name and Last Name)");

  const firstNameError = await waitVisible(
    By.xpath("//input[@name='firstName']/ancestor::div[contains(@class,'oxd-input-group')]//span[normalize-space()='Required']")
  );

  const lastNameError = await waitVisible(
    By.xpath("//input[@name='lastName']/ancestor::div[contains(@class,'oxd-input-group')]//span[normalize-space()='Required']")
  );

  expect(await firstNameError.isDisplayed()).to.equal(true);
  expect(await lastNameError.isDisplayed()).to.equal(true);

  console.log("Verifying user remains on Add Employee page");
  const currentUrl = await driver.getCurrentUrl();
  expect(currentUrl).to.include("/pim/addEmployee");

  console.log("BVA_TC01 PASSED: System prevented save when mandatory fields are empty");
});

it("BVA_TC02 - Verify validation when fields exceed max length (Names: 30, Employee ID: 10)", async function () {

  console.log("BVA_TC02 STARTED: BVA upper bound - Names(30) + EmpID(10)");

  const longName = "JohnAlanSmithJohnAlanSmithJohnAlanSmith"; 
  const longEmpId = "HL384HL384HL"; 

  console.log("Waiting for side menu and navigating to PIM");
  await waitVisible(By.css("aside.oxd-sidepanel"), 15000);

  const pimMenu = await waitVisible(By.xpath("//span[normalize-space()='PIM']"));
  await pimMenu.click();

  console.log("Opening Add Employee page");
  const addEmployeeTab = await waitVisible(By.xpath("//a[normalize-space()='Add Employee']"));
  await addEmployeeTab.click();

  await driver.wait(until.urlContains("/pim/addEmployee"), 10000);

  console.log("Entering overly long values into name fields (max 30)");
  const firstName = await waitVisible(By.name("firstName"));
  const middleName = await waitVisible(By.name("middleName"));
  const lastName = await waitVisible(By.name("lastName"));

  await firstName.clear();
  await firstName.sendKeys(longName);

  await middleName.clear();
  await middleName.sendKeys(longName);

  await lastName.clear();
  await lastName.sendKeys(longName);

  console.log("Entering overly long Employee ID (max 10)");
  const employeeId = await waitVisible(
    By.xpath("//label[normalize-space()='Employee Id']/../following-sibling::div/input")
  );

  await employeeId.click();
  await employeeId.sendKeys(Key.CONTROL, "a");
  await employeeId.sendKeys(Key.BACK_SPACE);
  await employeeId.sendKeys(longEmpId);

  console.log("Clicking Save to trigger validation");
  const saveBtn = await waitVisible(By.css("button[type='submit']"));
  await saveBtn.click();


  console.log("Verifying name validation message (Should not exceed 30 characters)");
  const nameMsg = "Should not exceed 30 characters";

  const firstNameError = await waitVisible(
    By.xpath(`//input[@name='firstName']/ancestor::div[contains(@class,'oxd-input-group')]//span[normalize-space()='${nameMsg}']`),
    15000
  );
  expect(await firstNameError.isDisplayed()).to.equal(true);

  console.log("Verifying user remains on Add Employee page (no redirect)");
  const currentUrl = await driver.getCurrentUrl();
  expect(currentUrl).to.include("/pim/addEmployee");

  console.log("Verifying employee is NOT created (no success toast)");
  const successToasts = await driver.findElements(By.xpath("//p[normalize-space()='Successfully Saved']"));
  expect(successToasts.length).to.equal(0);

  console.log("BVA_TC02 PASSED: Validation shown for max length violations (30/10) and user remained on Add Employee");
});


it("EG_TC01 - Verify Unicode/diacritic characters are supported in First and Last Name", async function () {

  console.log("EG_TC01 STARTED: Creating employee with valid data");

  console.log("Navigating to PIM module");
  const pimMenu = await waitVisible(By.xpath("//span[normalize-space()='PIM']"));
  await pimMenu.click();

  console.log("Opening Add Employee page");
  const addEmployeeTab = await waitVisible(By.xpath("//a[normalize-space()='Add Employee']"));
  await addEmployeeTab.click();

  await driver.wait(until.urlContains("/pim/addEmployee"), 10000);

  console.log("Entering employee data");

  const firstName = await waitVisible(By.name("firstName"));
  const middleName = await waitVisible(By.name("middleName"));
  const lastName = await waitVisible(By.name("lastName"));

  await firstName.clear();
  await firstName.sendKeys("Đorđe");

  await middleName.clear();

  await lastName.clear();
  await lastName.sendKeys("Šehić");

  console.log("Entering Employee ID");
  const employeeId = await waitVisible(By.xpath("//label[normalize-space()='Employee Id']/../following-sibling::div/input"));
  await employeeId.clear();
  await employeeId.sendKeys("HL359");

  console.log("Saving employee");
  const saveBtn = await waitVisible(By.css("button[type='submit']"));
  expect(await saveBtn.isEnabled()).to.equal(true);
  await saveBtn.click();

   console.log("Verifying navigation to Employee Details page");
    await driver.wait(
    until.urlContains("/pim/viewPersonalDetails"),
    15000
  );

  const currentUrl = await driver.getCurrentUrl();
  expect(currentUrl).to.include("/pim/viewPersonalDetails");

  console.log("Verifying created employee data");

  const displayedFirstName = await waitLocated(By.name("firstName"));
  const displayedLastName = await waitLocated(By.name("lastName"));

  await driver.wait(async () => {
    const v = await displayedFirstName.getAttribute("value");
    return (v || "").trim().length > 0;
  }, 15000);

  await driver.wait(async () => {
    const v = await displayedLastName.getAttribute("value");
    return (v || "").trim().length > 0;
  }, 15000);

  const firstVal = (await displayedFirstName.getAttribute("value")).trim();
  const lastVal = (await displayedLastName.getAttribute("value")).trim();

  console.log(`Displayed First Name: "${firstVal}"`);
  console.log(`Displayed Last Name: "${lastVal}"`);

  expect(firstVal).to.equal("Đorđe");
  expect(lastVal).to.equal("Šehić");
});

it("EG_TC02 - Verify system rejects Employee ID with only whitespace (trimmed to empty) and shows error toast", async function () {

  console.log("EG_TC02 STARTED: Employee ID whitespace-only input + toast validation");

  console.log("Navigating to PIM module");
  const pimMenu = await waitVisible(By.xpath("//span[normalize-space()='PIM']"), 15000);
  await pimMenu.click();


  console.log("Opening Add Employee page");
  const addEmployeeTab = await waitVisible(By.xpath("//a[normalize-space()='Add Employee']"), 15000);
  await addEmployeeTab.click();

  await driver.wait(until.urlContains("/pim/addEmployee"), 15000);


  console.log("Entering valid name data");
  const firstName = await waitVisible(By.name("firstName"), 15000);
  const middleName = await waitVisible(By.name("middleName"), 15000);
  const lastName = await waitVisible(By.name("lastName"), 15000);

  await firstName.clear();
  await firstName.sendKeys("John");

  await middleName.clear(); 
  await lastName.clear();
  await lastName.sendKeys("Smith");

  console.log("Entering Employee ID with whitespace only");
  const employeeId = await waitVisible(
    By.xpath("//label[normalize-space()='Employee Id']/../following-sibling::div/input"),
    15000
  );

  await employeeId.click();
  await employeeId.sendKeys(Key.CONTROL, "a");
  await employeeId.sendKeys(Key.BACK_SPACE);
  await employeeId.sendKeys("     "); 

  console.log("Attempting to save");
  const saveBtn = await waitVisible(By.css("button[type='submit']"), 15000);
  await saveBtn.click();

  console.log("Verifying error toast is displayed (Error + Invalid Parameter)");
  const toast = await waitVisible(
    By.xpath("//div[contains(@class,'oxd-toast-container')]//div[contains(@class,'oxd-toast')]"),
    15000
  );

  const toastText = (await toast.getText()).trim();
  console.log("TOAST TEXT:", toastText);

  expect(toastText).to.include("Error");
  expect(toastText).to.include("Invalid Parameter");

  console.log("Verifying user remains on Add Employee page (no redirect)");
  const currentUrl = await driver.getCurrentUrl();
  expect(currentUrl).to.include("/pim/addEmployee");

  console.log("Verifying Employee ID was trimmed to empty");
  const empIdValue = (await employeeId.getAttribute("value")).trim();
  expect(empIdValue).to.equal("");

  console.log("Verifying other fields retain values");
  expect((await firstName.getAttribute("value")).trim()).to.equal("John");
  expect((await lastName.getAttribute("value")).trim()).to.equal("Smith");

  console.log("Verifying employee is NOT created (no success toast)");
  const successToasts = await driver.findElements(
    By.xpath("//div[contains(@class,'oxd-toast-container')]//p[normalize-space()='Successfully Saved']")
  );
  expect(successToasts.length).to.equal(0);

  console.log("EG_TC02 PASSED: Whitespace-only Employee ID rejected and error toast displayed");
});

it.only("EG_TC03 - Verify system enforces uniqueness of Employee ID (duplicate Employee Id rejected)", async function () {

  console.log("EG_TC03 STARTED: Duplicate Employee ID validation");

  const firstNameValue = "John";
  const lastNameValue = "Smith";
  const duplicateEmpId = "HL384";

  console.log("Navigating to PIM module");
  const pimMenu = await waitVisible(By.xpath("//span[normalize-space()='PIM']"), 15000);
  await pimMenu.click();

  console.log("Opening Add Employee page");
  const addEmployeeTab = await waitVisible(By.xpath("//a[normalize-space()='Add Employee']"), 15000);
  await addEmployeeTab.click();

  await driver.wait(until.urlContains("/pim/addEmployee"), 15000);

  console.log("Entering employee data with DUPLICATE Employee ID");
  const firstName = await waitVisible(By.name("firstName"), 15000);
  const middleName = await waitVisible(By.name("middleName"), 15000);
  const lastName = await waitVisible(By.name("lastName"), 15000);

  await firstName.clear();
  await firstName.sendKeys(firstNameValue);

  await middleName.clear(); 

  await lastName.clear();
  await lastName.sendKeys(lastNameValue);

  console.log("Entering duplicate Employee ID");
  const employeeId = await waitVisible(
    By.xpath("//label[normalize-space()='Employee Id']/../following-sibling::div/input"),
    15000
  );

  await employeeId.click();
  await employeeId.sendKeys(Key.CONTROL, "a");
  await employeeId.sendKeys(Key.BACK_SPACE);
  await employeeId.sendKeys(duplicateEmpId);

  console.log("Clicking Save to trigger duplicate validation");
  const saveBtn = await waitVisible(By.css("button[type='submit']"), 15000);
  await saveBtn.click();

  console.log("Verifying validation error message: Employee Id already exists");
  const duplicateError = await waitVisible(
    By.xpath(
      "//label[normalize-space()='Employee Id']/ancestor::div[contains(@class,'oxd-input-group')]//span[contains(@class,'oxd-input-field-error-message') and normalize-space()='Employee Id already exists']"
    ),
    15000
  );

  expect(await duplicateError.isDisplayed()).to.equal(true);
  expect((await duplicateError.getText()).trim()).to.equal("Employee Id already exists");

  console.log("Verifying user remains on Add Employee page (no employee created)");
  const currentUrl = await driver.getCurrentUrl();
  expect(currentUrl).to.include("/pim/addEmployee");

  console.log("Verifying entered values are retained (no unexpected clearing)");
  expect((await firstName.getAttribute("value")).trim()).to.equal(firstNameValue);
  expect((await lastName.getAttribute("value")).trim()).to.equal(lastNameValue);

  const empIdVal = (await employeeId.getAttribute("value")).trim();
  expect(empIdVal).to.equal(duplicateEmpId);

  console.log("EG_TC03 PASSED: Duplicate Employee ID correctly rejected");
});

});
