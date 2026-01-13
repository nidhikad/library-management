# MongoDB Terminal Commands Guide

## Connect to MongoDB

```bash
mongosh
```

Or connect to a specific database:
```bash
mongosh library-management
```

## Basic Commands

### Show all databases
```bash
show dbs
```

### Use a database
```bash
use library-management
```

### Show collections (tables)
```bash
show collections
```

## View Data

### View all books
```bash
db.books.find().pretty()
```

### View all members
```bash
db.members.find().pretty()
```

### View all loans
```bash
db.loans.find().pretty()
```

### View loans with populated book and member info
```bash
db.loans.find().populate('book').populate('member')
```

## Count Documents

### Count books
```bash
db.books.countDocuments()
```

### Count active loans
```bash
db.loans.countDocuments({ status: 'active' })
```

### Count overdue loans
```bash
db.loans.countDocuments({ status: 'overdue' })
```

## Search/Filter

### Find a specific book by title
```bash
db.books.find({ title: "Book Title" }).pretty()
```

### Find books by author
```bash
db.books.find({ author: "Author Name" }).pretty()
```

### Find active loans
```bash
db.loans.find({ status: 'active' }).pretty()
```

### Find overdue loans
```bash
db.loans.find({ status: 'overdue' }).pretty()
```

### Find loans by member email
```bash
db.loans.find().populate('member').find({ 'member.email': 'email@example.com' })
```

## Format Output

### Pretty print (formatted)
```bash
db.books.find().pretty()
```

### Limit results
```bash
db.books.find().limit(5).pretty()
```

### Sort results
```bash
db.books.find().sort({ createdAt: -1 }).limit(10).pretty()
```

## Advanced Queries

### Find books with available copies
```bash
db.books.find({ availableCopies: { $gt: 0 } }).pretty()
```

### Find books with no available copies
```bash
db.books.find({ availableCopies: 0 }).pretty()
```

### Find loans due in the next 7 days
```bash
db.loans.find({ 
  dueDate: { 
    $gte: new Date(), 
    $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) 
  } 
}).pretty()
```

## Exit MongoDB Shell
```bash
exit
```
or press `Ctrl+C`

