CREATE DATABASE IF NOT EXISTS water_refilling_db;
USE water_refilling_db;

CREATE TABLE CUSTOMER (
    CustomerID INT AUTO_INCREMENT PRIMARY KEY,
    CustomerName VARCHAR(100) NOT NULL,
    ContactNumber VARCHAR(20) NOT NULL,
    Address TEXT NOT NULL,
    CustomerType ENUM('Residential', 'Commercial', 'Walk-in') DEFAULT 'Residential',
    Status ENUM('Active', 'Inactive') DEFAULT 'Active'
);

CREATE TABLE PRODUCT (
    ProductID INT AUTO_INCREMENT PRIMARY KEY,
    ProductName VARCHAR(100) NOT NULL,
    ContainerType ENUM('5-Gallon Round', '5-Gallon Slim', '1-Gallon Bottle', '500ml Bottle', 'Refill Only') NOT NULL,
    Price DECIMAL(10, 2) NOT NULL,
    Status ENUM('Available', 'Unavailable') DEFAULT 'Available'
);

CREATE TABLE EMPLOYEE (
    EmployeeID INT AUTO_INCREMENT PRIMARY KEY,
    EmployeeName VARCHAR(100) NOT NULL,
    Position ENUM('Owner/Manager', 'Staff', 'Delivery Staff', 'Cashier') NOT NULL,
    ContactNumber VARCHAR(20) NOT NULL,
    Status ENUM('Active', 'Inactive') DEFAULT 'Active'
);

CREATE TABLE PAYMENT_METHOD (
    PaymentMethodID INT AUTO_INCREMENT PRIMARY KEY,
    MethodName VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE CUSTOMER_ORDER (
    OrderID INT AUTO_INCREMENT PRIMARY KEY,
    CustomerID INT NOT NULL,
    EmployeeID INT NOT NULL,
    OrderDate DATETIME DEFAULT CURRENT_TIMESTAMP,
    DeliveryAddress TEXT NOT NULL,
    TotalAmount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    OrderStatus ENUM('Pending', 'Processing', 'Completed', 'Cancelled') DEFAULT 'Pending',
    FOREIGN KEY (CustomerID) REFERENCES CUSTOMER(CustomerID) ON UPDATE CASCADE,
    FOREIGN KEY (EmployeeID) REFERENCES EMPLOYEE(EmployeeID) ON UPDATE CASCADE
);

CREATE TABLE ORDER_DETAIL (
    OrderDetailID INT AUTO_INCREMENT PRIMARY KEY,
    OrderID INT NOT NULL,
    ProductID INT NOT NULL,
    Quantity INT NOT NULL CHECK (Quantity > 0),
    UnitPrice DECIMAL(10, 2) NOT NULL,
    Subtotal DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (OrderID) REFERENCES CUSTOMER_ORDER(OrderID) ON DELETE CASCADE,
    FOREIGN KEY (ProductID) REFERENCES PRODUCT(ProductID) ON UPDATE CASCADE
);

CREATE TABLE DELIVERY (
    DeliveryID INT AUTO_INCREMENT PRIMARY KEY,
    OrderID INT NOT NULL,
    EmployeeID INT NOT NULL,
    DeliveryDate DATETIME NULL,
    DeliveryStatus ENUM('Pending', 'Out for Delivery', 'Delivered', 'Cancelled') DEFAULT 'Pending',
    Remarks TEXT,
    FOREIGN KEY (OrderID) REFERENCES CUSTOMER_ORDER(OrderID) ON DELETE CASCADE,
    FOREIGN KEY (EmployeeID) REFERENCES EMPLOYEE(EmployeeID) ON UPDATE CASCADE
);

CREATE TABLE PAYMENT (
    PaymentID INT AUTO_INCREMENT PRIMARY KEY,
    OrderID INT NOT NULL,
    PaymentMethodID INT NOT NULL,
    PaymentDate DATETIME DEFAULT CURRENT_TIMESTAMP,
    AmountPaid DECIMAL(10, 2) NOT NULL,
    PaymentStatus ENUM('Paid', 'Partial', 'Unpaid') DEFAULT 'Unpaid',
    FOREIGN KEY (OrderID) REFERENCES CUSTOMER_ORDER(OrderID) ON DELETE CASCADE,
    FOREIGN KEY (PaymentMethodID) REFERENCES PAYMENT_METHOD(PaymentMethodID) ON UPDATE CASCADE
);

INSERT INTO PAYMENT_METHOD (MethodName) VALUES ('Cash'), ('GCash'), ('Maya'), ('Bank Transfer');

INSERT INTO CUSTOMER (CustomerName, ContactNumber, Address, CustomerType, Status) VALUES
('Juan Dela Cruz', '0917-123-4567', 'Purok 3, Brgy. Poblacion', 'Residential', 'Active'),
('Maria Santos', '0918-987-6543', 'Blk 4 Lot 12, Villa Verde', 'Residential', 'Active'),
('Golden Spoon Eatery', '0922-555-8899', 'Main Highway, Brgy. Centro', 'Commercial', 'Active');

INSERT INTO PRODUCT (ProductName, ContainerType, Price, Status) VALUES
('Purified Drinking Water (Refill)', 'Refill Only', 25.00, 'Available'),
('Alkaline Water (Refill)', 'Refill Only', 35.00, 'Available'),
('Purified Water w/ Slim Container', '5-Gallon Slim', 180.00, 'Available'),
('Purified Water w/ Round Container', '5-Gallon Round', 180.00, 'Available');

INSERT INTO EMPLOYEE (EmployeeName, Position, ContactNumber, Status) VALUES
('Roberto Reyes', 'Owner/Manager', '0917-000-1111', 'Active'),
('Carla Mendoza', 'Cashier', '0919-222-3333', 'Active'),
('Mark Villanueva', 'Delivery Staff', '0920-444-5555', 'Active'),
('Elena Gomez', 'Staff', '0921-666-7777', 'Active');

INSERT INTO CUSTOMER_ORDER (CustomerID, EmployeeID, OrderDate, DeliveryAddress, TotalAmount, OrderStatus) VALUES
(1, 4, '2026-12-12 08:30:00', 'Purok 3, Brgy. Poblacion', 75.00, 'Completed'),
(3, 4, '2026-12-12 09:15:00', 'Main Highway, Brgy. Centro', 250.00, 'Pending');

INSERT INTO ORDER_DETAIL (OrderID, ProductID, Quantity, UnitPrice, Subtotal) VALUES
(1, 1, 3, 25.00, 75.00),
(2, 1, 10, 25.00, 250.00);

INSERT INTO DELIVERY (OrderID, EmployeeID, DeliveryDate, DeliveryStatus, Remarks) VALUES
(1, 3, '2026-12-12 09:00:00', 'Delivered', 'Left at front gate as instructed'),
(2, 3, NULL, 'Pending', 'Deliver before lunch');

INSERT INTO PAYMENT (OrderID, PaymentMethodID, PaymentDate, AmountPaid, PaymentStatus) VALUES
(1, 1, '2026-12-12 09:05:00', 75.00, 'Paid'),
(2, 2, '2026-12-12 09:15:00', 0.00, 'Unpaid');