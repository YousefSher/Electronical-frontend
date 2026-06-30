# Functional requirements

## Actors

1.  Customers
2.  Store Owners (Specialized in selling new or refurbished items)
3.  Administrators
4.  Users: Refers to both Customers and Store Owners

## User Management

### Account Registration

#### Registration Data

1.  The System shall allow Users to register by entering their full name, email, username, password and should select one of two account types \[Customer, Store Owner\]

#### Store Owner Account Completion

1.  Users should fill a form in case they chose Store Owner role, providing their business details including the following fields
    1.  **Identity:** Store’s Name (Unique), Owner’s Name, Owner’s National ID (Unique), Picture of the Business Registration
    2.  **Location/Working-hours:** Exact Coordinates on Google Maps of the location/locations (Unique), opening time of each location, Closing time of each location
    3.  **Branding:** Logo (if available), Specialty options: \[New, Refurbished, Both\]
2.  System shall notify Administrators of submitted store owner applications
3.  System shall not create the account with Store Owner role before Store Owner request is accepted / rejected
4.  Administrator should be able to accept or reject Store Owner request
    1.  System shall complete Account Creation of Store Owner and give the User “Store Owner” role in case Administrator accepts the Store Owner request
    2.  System shall discontinue Account Creation, in case Administrator rejects the Store Owner request
5.  System shall send an Email to user’s email to indicate whether his request was accepted / rejected

#### Account Activation

1.  Users should receive an activation email after account creation on their registered email to activate their account and verify their identity. If user doesn’t activate his account in a 30-day timeframe his account should be deleted from the system
2.  System shall assign all new users role “Customer” by default upon account creation

### Account Login

1.  Users should be able to login into the application using their (email or username) and their password
2.  System shall deny access to accounts with pending Store Owner requests

### Password Reset

1.  System shall allow users to reset their password using a reset link sent to their registered email address
2.  System shall notify users via email when their password is changed

### User Profile Management

1.  System shall provide a dashboard allowing users to view their profile information, including
    1.  Full Name, Username, Email, Phone Number, Saved Locations, and Account Creation Date
2.  Users should be able to add / remove a Phone Number
3.  Users should be able to add / remove one or more of their addresses
4.  Users should be able to edit their personal information including Full Name, Username, Phone Number
5.  Administrators should be able to view User Profiles which includes all User’s personal information except the Password

## Browsing

### Search

#### Product Search & Filter

1.  Customers should be able to search for products by name or description and view detailed results of products in the system including the following for each product result
    1.  Name, Picture, Part of Description, Price, Name of Store listing this product, Product Average Rating
2.  Customers should be able to filter product search results using the following criteria
    1.  Category and Sub-Categories, Brand, Price Range, Condition \[New, Refurbished\]
3.  Customers should be able to sort search results by price (Low to High / High to Low)

#### Store Search & Filter

1.  Customers should be able to search for specific stores by name and view detailed results of stores in the system including for each store result
    1.  Store Name & Logo, Store Specialty \[New, Refurbished, Both\], Store Badges (If any), Store Average Rating
2.  Customers should be able to filter store search results using the following criteria
    1.  Location (any store that has a location within 1km around the chosen location should be visible), Store Specialty \[New, Refurbished, Both\]
3.  Customers should be able to sort the search results according to following criteria
    1.  Highest / Lowest average rating, Highest / Lowest trust score

### View Product

#### Product Information Display

1.  Customers should be able to view a Product Details Page upon selecting a product from product search page including Product’s
    1.  Name, Picture, Description, Brand, Price, Attributes, Average Rating, Condition \[New, Refurbished\]
2.  Customers should be able to view Store name, Earned badges and Store’s average rating
3.  Customers should be able to view product reviews, ratings and username of Customer who posted the review

#### Product Q&A

1.  System shall allow customers to post questions on products and store owners to reply to them
2.  System shall notify the respective user whenever a new question or reply is posted
3.  Users should be able to report Questions / Replies for the following reasons
    1.  Offensive / Abusive content, Off topic, Inappropriate content (e.g. piracy links, illegal materials etc...)

### View Store

#### Store Profile

1.  Customers should be able to select a store from store search results and system shall show the User the Store page including
    1.  **Store Information:** Name and logo (If available), Specialty \[New, Refurbished, Both\], Average Rating, Trust Score, Earned Badges, Location / Locations, Rating & Reviews and Username of Customer who posted the review
    2.  Product Listings
    3.  Store’s Refund Policy
    4.  Private Messaging Option

## AI Service

### Chatbot

#### Chatbot Querying

1.  Customers should be able to query the chatbot (using text) for product recommendations
    1.  System shall allow only recommendation-based queries
2.  System shall allow the chatbot to ask the customer questions to clarify customer’s needs and constraints

#### Single Product Recommendation

1.  System shall display recommended relevant products currently available / in stock only and each product should include Product’s
    1.  Name, Attributes, Price, Small Justification of the recommendation
2.  Customers should be able to select any of the products and system shall automatically search for the product using main search feature defined in Section 4.2.1.1

#### Multiple Product Recommendation

1.  System shall generate one or more recommended and compatible product configurations composed only of in-stock products when the user requests a composite product (e.g., a desktop PC build)
2.  System shall display for each product in each configuration Product’s
    1.  Name, Attributes, Price, Small Justification of the recommendation
3.  Customers should be able to select any of the products inside the configuration and system shall automatically search for the product using main search feature in Section 4.2.1.1

### Visual Product Finder

#### Image Input & Recognition

1.  Customers should be able to upload an image of a product they would like to identify
2.  System shall recognize the product and identify its name, brand, model / year and its attributes

#### Image Recognition Output

1.  System shall return to customer one of three outcomes
    1.  Exact Match: System shall return the product’s name, brand, model / year and its attributes
    2.  Suggested Matches
        1.  System shall generate a list of potential product matches, sorted in descending order by AI confidence score (most likely to least likely)
        2.  System shall show in each product its product name, brand, model, year and its attributes
    3.  Request for Better Input: System shall return no products and prompt the user to take a picture from a different angle
2.  Customers should be able to select any of the products and system shall automatically search for the product using main search feature in Section 4.2.1.1

## Refurbishment Marketplace

### Product Listing

#### Product Listing Creation

1.  Customers should be able to create marketplace listings to sell their used products to Store Owners with “Refurbished” or “Both” specialty by providing the following
    1.  Product’s Name, Description, Images, Condition (Description of Condition)
2.  System shall assign the listing state “Active” upon listing creation

#### Product Listing Search & Display

1.  Store Owners should be able search the listings in the marketplace via text and system shall display only Listings with states “Active” and “Bidding”
    1.  Information the customer provided in FR 4.5.1.1.1
    2.  Listings Q&A and username of Store Owners / Customers
    3.  Listing Bids with Bid Amount / Store Owner username and his trust score
    4.  Number of bids
2.  Store Owners should be able to report a listing according for the following reasons
    1.  Offensive / Abusive content, off topic, Inappropriate content (e.g. piracy links, illegal materials etc...)

#### Product Listing Q&A

1.  System shall allow store owners to post questions on listings and scustomers to reply to them
2.  System shall notify the respective user whenever a new question or reply is posted
3.  Users should be able to report Questions / Replies for the following reasons
    1.  Offensive / Abusive content, Off topic, Inappropriate content (e.g. piracy links, illegal materials etc...)

### Refurbishment Marketplace Dashboard Management

#### Customer Listings Management

1.  Customers should be able to view their current listings, and system shall show the information of each listing regardless of its state according to FR 4.5.1.2.1
2.  Customers should be able to edit their listing’s information only when it has state “Active”
3.  Customers should be able to delete their listing only when it has “Active” or “Bidding” state
4.  System shall notify all store owners who placed bids on a listing when the listing is deleted by the customer
5.  Customers should be able to filter their listings by Listing state (all states) / Date Posted (Newest / Oldest)

#### Store Owner Listings Management

1.  Store Owners should be able to edit their bid amount / remove their bid before Customer accepts it
2.  Store Owners should only have one active bid per listing
3.  Store Owners should be able to view the listings that they placed bids on and system shall show the information of each listing with state “Bidding” or “Sold” according to FR 4.5.1.2.1
4.  Store Owners should be able to filter listings by Listing state (Bidding, Sold) / Date of bid placement (Newest / Oldest)

#### Product Listings States

1.  System shall support the following listing states
    1.  Active - Listing is published, accepting bids
    2.  Bidding - Listing has at least one bid, customer hasn't accepted yet
    3.  Sold - Customer accepted a bid
2.  System shall only allow state transitions
    1.  Active → Bidding (when first bid is placed)
    2.  Bidding → Active (when all bids are withdrawn)
    3.  Bidding → Sold (when customer accepts a bid)
    4.  Sold -> Bidding (after bidding acceptance no order is placed)

#### Order Display

1.  Customers and Store Owners should be able to view their Orders and their States including
    1.  Seller Name, Buyer Store Name, Accepted Bid Amount, Listing Details, Pickup Location, Drop-off Location, Customer Phone Number, Store Owner Phone Number, Order Creation Date, Order State, Delivery Fee, Total Amount
2.  Customers should be able to filter orders by Order State (All, Awaiting Confirmation, Awaiting Inspection, In Transit, Completed, Cancelled)
3.  Store Owners should be able to filter orders by Order State (All, Awaiting Confirmation, Awaiting Inspection, In Transit, Completed, Cancelled)

### Marketplace bidding

1.  Store owners should be able to place biddings on customer’s listing only in states “Active” or “Bidding”, which is the amount of money the store owner is willing to pay for the product in the listing
2.  Customers should be able to accept only one bid from their listing and system shall change listing state to “Sold”
3.  System shall notify the Store Owner when their bid is accepted
4.  System shall notify all other Store Owners who placed bids on a listing that it has been Sold
5.  Store Owners should be able to update their bid amount or withdraw their bid before the Customer accepts it

### Marketplace Order Management

#### Marketplace Order States

1.  System shall support the following order states:
    1.  AwaitingConfirmation - Bid accepted, waiting for Customer to confirm order details
    2.  AwaitingInspection - Both parties confirmed, waiting for delivery and inspection
    3.  InTransit - Product picked up, being delivered to Store Owner
    4.  UnderInspection - Product delivered, Store Owner can inspect
    5.  InspectionApproved - Inspection passed
    6.  InspectionRejected - Inspection failed
    7.  Completed - Order finalized
    8.  Cancelled - Order cancelled

#### Marketplace Pre-Order Initialization & Confirmation Flow

1.  Customers should be able to provide the following details after bid acceptance
    1.  Pickup address using one of their saved addresses
    2.  Phone Number using their saved phone number
    3.  Payout Account Details (to receive the bidding amount): Payout Account Identifier (IBAN/Wallet Number), Payout Name, National ID, Bank Code
2.  After Customer confirms their order details, the order is created and Store Owner can submit their info
3.  Store Owners should be able to provide the following details
    1.  Dropoff Address using one of their saved store locations
    2.  Phone Number using their saved phone number
4.  After Store Owner submits their info, the system retrieves a delivery fee from the Delivery Provider and displays it to the Store Owner
5.  Store Owners should be able to confirm the order after reviewing the delivery fee
6.  After Store Owner confirmation
    1.  The Store Owner is provided with payment URLs to pay the bid amount and delivery fee
    2.  The order state transitions to "AwaitingInspection"
    3.  The system sends order details to the Delivery Provider to arrange pickup from the Customer
7.  System shall notify the Customer when the order has been confirmed by the Store Owner
8.  The system manages payment holds and transfers via the payment provider (no direct card entry in the frontend)

#### Marketplace Order Cancellation

1.  System shall allow an order to be canceled by either the customer or the store owner only if the order has not been confirmed by both parties
2.  System shall automatically cancel an order if it is not confirmed within 24 hours

#### Marketplace Order Inspection States

1.  System shall update the order status to "InTransit" and then "UnderInspection" as the delivery progresses
2.  Store Owners should be able to complete the inspection within 48 hours of the order status changing to "UnderInspection"
3.  Store Owners can either
    1.  Approve the inspection (product matches listing) → state changes to "InspectionApproved"
    2.  Reject the inspection (product does not match listing), providing a reason → state changes to "InspectionRejected"
4.  System shall automatically approve the inspection and assign it state "InspectionApproved" if Store Owner didn’t inspect the product in the 48-hour time frame

#### Marketplace Order Inspection Outcomes

1.  **Inspection Approved**
    1.  System transfers the bidding amount from the Store Owner to the Customer
    2.  System notifies the Customer that the inspection was approved
    3.  Order eventually transitions to "Completed"
2.  **Inspection Rejected**
    1.  System releases the Store Owner's held payment
    2.  No fees are transferred to the Customer
    3.  System arranges the return of the product to the Customer and pays the delivery company the return delivery fee

#### Marketplace Order Completed State

1.  System shall assign Order state “Completed” only after all payments and transfers are finalized

## Discussion Board

### Discussion Board Posts

#### Post Creation & Content

1.  Users should be able to create public posts and add the following
    1.  Textual Title, Textual Description, Images in description
2.  Users should be able to delete their post given the Post is in “Open” state only

#### Post Categorizing & Tagging

1.  Users should be able to categorize their posts with one of the following categories
    1.  Question (Q&A), Discussion, Repair / Refurbish Guides, Product Request, Ads & Offers \[For Store Forum Only\]
2.  Users should be able to apply tags that are relevant to their posts (e.g. Laptop, PC Build, Air Conditioner, etc...)

#### Post Comments & Likes

1.  Users should be able to leave comments under posts
2.  Users should be able to delete their comments given that the Post is in “Open” state only
3.  Users should be able to like / dislike a comment
4.  Users should be able to delete their like / dislike on a comment given that the Post is in “Open” state only
5.  System shall send a notification to Users whenever their post receives a comment
6.  System shall send a notification to Users whenever their comment receives a like

#### Post States

1.  System shall assign the post state “Open” upon creation
2.  Administrators should be able to change post state to “Closed” and no further comments / likes on comments will be allowed in these cases
    1.  Question Resolved in case of question, Post / Comments are off topic
3.  System shall automatically assign the post state “Closed” after 30 days of inactivity

#### Post Display

1.  Users should be able to view all recently posted posts and should be able to view the following for each post
    1.  Post’s Title & Description, Post’s Comments, Post’s Comment Count, Like Count of Comments in Post, Post Author’s Username, Post’s Tags
2.  Store Owners who created a post should appear with their Trust Score and Badges

#### Post & Comments Reporting & Moderation

1.  Users should be able to report posts and comments and select one of the following reasons
    1.  Post has offensive / Abusive content, Post is off topic, Post has inappropriate content (e.g. piracy links, illegal materials etc...)
2.  System shall send a notification to Administrators of the report with the link to the post.
3.  Administrator should be able to delete a post or a comment for any of the reasons specified in report

#### Post Search & Filtering

1.  Users should be able to search for posts by the following
    1.  Phrases inside post’s title or description, Author’s Username
2.  Users should be able to filter posts by the following
    1.  Post’s Category, Post’s Tags, Post’s Date (Newest / Oldest), Post’s Popularity (Most Commented On), Post’s State (Open / Closed), Subscribed Store Forums

### Discussion Board Store Forum

#### Store Forum Creation

1.  Store Owners should be able to create their own Store Forum
    1.  Store Forums are like the main page of discussion board except they are only for store owners to post what they want
2.  Store Owners should be able to give their Store Forum a name or it shall be assigned the Store Owner’s username in case he didn’t choose a name

#### Store Forum Permissions & Interactions

1.  Store Owners should be able to post in their own store forums, and no other user should be able to post in a Store Owner’s store forum
2.  Users should be able to view stores store forums and should be able to do the following inside a store’s store forum
    1.  View Posts, Comment, Like / Dislike Comments

#### Store Forum Management

1.  Store Owners with a Store Forum should be able to delete their Store Forum which will delete all posts associated with it
2.  Store Owners with a Store Forum should be able to edit their Store Forum name
3.  Store Owners with a Store Forum should be able to view their subscriber count

#### Store Forum Subscriptions

1.  Users should be able to subscribe or unsubscribe to a Store Forum
2.  Users should be able to view the Store Forums they are subscribed to
3.  System shall send a notification to subscribers of a Store Forum whenever a new post is created on the Store Forum

## Store Management

### Store Page Customization

#### Store Page Design Customization

1.  System shall automatically assign the logo attached in the Store Owner form (if attached) to the store page
2.  Store Owners should be able to edit the store banner and logo

#### Store Page Partitioning Customization

1.  Store Owners should be able to create, edit, and remove sections on their store page
2.  Store Owners should be able to give the section and name and should be able to edit the name
3.  Store Owners should be able to give a section a prioritizing order to indicate which section appears first
4.  Store Owners should be able to add or remove Product Listings in each section

#### Store Page Refund Policy Customization

1.  Store Owners should be able to add / edit / delete his refund policy to the store page

### Products Listing Management

#### Product Listing Requirements

1.  Store Owners should be able to provide the required data for each product listing which includes
    1.  Product Name, Description, Brand, Price, Image, Category & Subcategory, Condition \[New, Refurbished\], Attributes which are according to each product, Add Tags with a limit of 20 characters per tag and a limit of 10 tags \[Optional\], Number in Stock

#### Product Listing Categorization

1.  System shall provide predefined category and subcategories for a product listing
2.  System shall allow listing of a product that doesn’t have a predefined category / subcategory under the category “Other”

#### Product Listing Lifecycle Actions

1.  Store Owners should be able to delete a product listing
2.  Store Owners should be able to edit everything in a product listing

## Reputation Service

### Store Trust Score Metrics

1.  System shall calculate a dynamic trust score for each store from 0 to 100 based on the following metrics
    1.  **Reputation:** Average store rating and average products’ rating listed by a store
    2.  **Total Orders:** Total number of orders
    3.  **Reliability:** Order acceptance rate, Completion rate
    4.  **Responsiveness:** Response rates to public Q&As and private messages

### Store Badges

System shall assign badges to stores when they meet specific achievement criteria. Each badge shall have defined requirements for earning and conditions for revocation

1.  Top Rated
    1.  Requirements: Trust score ≥ 90 AND store average rating ≥ 4.5
    2.  Revocation: Badge is removed if trust score falls below 90 OR store average rating falls below 4.5
2.  Verified Seller
    1.  Requirements: Minimum of 50 completed orders AND completion rate ≥ 90%
    2.  Revocation: Badge is removed if completion rate falls below 90%
3.  Year of Excellence
    1.  Requirements: Minimum of 20 completed orders in the past 12 months AND maintained trust score ≥ 80 throughout the year
    2.  Revocation: Badge expires after 12 months unless requirements are still met at renewal
4.  5-Star Products
    1.  Requirements: Average product rating ≥ 4.6 across all listed products
    2.  Revocation: Badge is removed if average product rating falls below 4.6
5.  Perfect Acceptor
    1.  Requirements: Order acceptance rate ≥ 95% AND minimum of 50 total orders
    2.  Revocation: Badge is removed if acceptance rate falls below 95%
6.  Bounty Hunter
    1.  Requirements: Store has more than 10 total marketplace orders & refurbishment marketplace order completion rate ≤ 80%
    2.  Revocation: Badge is removed if no refurbishment marketplace order has been done in the past 30 days

## Order Management

### Shopping Cart Management

1.  Customers should be able to add or remove products to their shopping cart
2.  Customers should be able to update (add / remove) the quantities of their desired products in their shopping cart
3.  System shall display the total cost of the products in the cart before checkout

### Checkout process

1.  Customers should be able to checkout their shopping cart to make an order which includes
    1.  Products in the shopping cart and their quantity
    2.  Total price of the order with tax (delivery cost not included)
    3.  Address of delivery (either the user chooses one of the saved addresses or the user enters a location using google maps)
    4.  Saved phone number of the user
    5.  Method of payment \[Cash on delivery / Online Payment\]

### Order Sates

#### Order Pending State

1.  System shall assign the order “Pending” state right after checkout

#### Order Rejection State

1.  Store Owners should be able to reject the order from their Store Owner order dashboard and order shall be assigned the state “Rejected”

#### Order Acceptance State

1.  Store Owners should be able to accept an order from their Store Owner Order dashboard, provide pickup location and order shall be assigned the state “Accepted”
2.  System shall send order details to delivery company which includes
    1.  Pickup address, Delivery address, Customer Phone Number, Products’ Weights, Products’ Dimensions
3.  System shall receive the delivery cost from the delivery company and system shall add delivery cost to the total order cost

#### Order Cancellation State

1.  Customers should be able to cancel an order if it’s in the “Pending” or “Accepted” state from the customer order dashboard

#### Order Confirmation State

1.  Customers should be able to confirm the order from the customer order dashboard after viewing final total cost and order shall be assigned the state “Confirmed”
2.  Customers should be able to pay online if he chose the online payment option
3.  System shall send an order confirmation email to customer’s email

#### Order Completion State

1.  Customers should be able to pay for the order when it's delivered if he chose cash on delivery option
2.  System shall assign the order state “Complete” after order is delivered to customer

### Customer & Store Owner Order Dashboard

1.  Customers should be able to view a list of all active and past orders associated with their account, in addition to this Store Owners could view incoming orders too
2.  Customers and Store Owners should be able to filter orders based on their current state (e.g., Pending, Accepted, Confirmed, Complete, or Cancelled)
3.  Customers and Store Owners should be able to view specific details for each order including
    1.  List of Products, Quantities, Total Cost, Order State

### Post Order Interactions

#### Store Messaging

1.  Customers should be able to privately message (real time) the Store
    1.  System shall only grant access to private messaging if Customer made an order from the store in a 30-day timeframe
    2.  System shall only allow text messages and links will be denied from being sent
2.  Store Owners should be able to respond to customer’s private message within the 30-day timeframe
3.  Customers and Store Owners should be able to view the conversation
4.  Customers and Store Owners should receive a notification when someone messages them

#### Store & Product Review & Rating

1.  System shall allow only customers who purchased a product within a 30-day timeframe to submit reviews and ratings for the product or the associated store
    1.  Rate should be from 1-5 with 0.5 accuracy
2.  Customers should be able to edit or delete their own reviews

## Administrator Management

### Administrator Account Initialization & Roles

1.  System shall have at least one Super Administrator account assigned at system initialization
2.  System shall allow only the account of role “Super Administrator” to assign / de-assign role “Admin” to other accounts
3.  Super Administrator accounts should be able to have access to all Administrator permissions

# Non-Functional requirements

## Security

1.  System shall authenticate users and issue a JWT upon successful authentication
2.  System shall validate user’s JWT every time he tries to access an endpoint requiring authorization
3.  JWTs should expire after 15 minutes
4.  System shall support refresh tokens with a maximum lifetime of 30 days to obtain new JWT access tokens when they expire
5.  System shall enforce Authorization on endpoints that require a specific role
6.  System shall encrypt user Passwords
7.  Chatbot service shall not be able to edit the database tables directly by writing SQL
8.  System shall validate all data returned by the AI before executing them or displaying them to the user to prevent Indirect Prompt Injection (e.g. User tricking AI to return malicious prompts) or data leakage
9.  API Keys and Database Connection Strings shall be injected via Environment Variables or a Secrets Manager and never stored in the source code or version control

## Usability

1.  System shall use a consistent color scheme across all pages, and they all should be indicating modernism and technology that are also comfortable to the eye
2.  System’s interactive elements, including buttons, links, and form inputs, shall have consistent styling and behavior
3.  System’s Error messages shall be clearly highlighted using a red color or an error icon adjacent to the error text, and the text should provide guidance for the user on how to fix the error or deal with it if possible
4.  System’s user interface must adapt fluidly to various screen sizes and resolutions, including desktop, tablet, and mobile devices
5.  System shall provide an indicator of where the user is to navigate back efficiently
6.  System’s Form fields shall display clear labels and placeholder text to guide user input

## Maintainability

### Code Architecture

1.  System’s backend design and code shall adhere to SOLID Principles to ensure loose coupling and High cohesion
2.  System’s backend design and code shall be layered, separating each layer to ensure a single Job for each layer
    1.  Presentation Layer (Controller Layer)
    2.  Service Layer (Business Logic)
    3.  Repository Layer (Data Access Layer)
3.  System’s backend design and code shall use Repository Pattern to separate data access from business logic
4.  System’s backend shall use Dependency Injection to ensure loose coupling and cohesiveness of functionalities (Functionalities shouldn’t instantiate objects themselves)

### Configurations Management

1.  System shall store API Keys and Connection Strings in a separate configurations file to separate code from configurations

### Code Standards

1.  System’s backend code shall use C# Naming conventions to make code easier to read, understand and ensure consistency
    1.  PascalCase for class names, method names, properties, and public fields
    2.  camelCase for method parameters, local variables, and private fields
2.  Complex functionality i.e. (Hard to understand from just reading the code) should include comments explaining them

### API & Database Documentation

1.  System shall automatically generate API documentation using Swagger which is integrated into ASP.NET Core
2.  Database schema changes shall be documented through Migrations to provide history of Database and rolling back options if needed

### Version Control

1.  System’s Code (backend / frontend) shall be managed using Git to ensure proper versioning
2.  Git Commits shall have meaningful descriptions that explain changes