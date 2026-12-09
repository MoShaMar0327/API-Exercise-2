// TODO: Fetch all books and use filter() to keep only the Fantasy books
// TODO: Use sort() to order the books by rating, highest first
// TODO: Use find() to get the first book published before 1950
// TODO: Use reduce() to work out the average number of pages, rounded to one decimal place
const api_url = "https://matthew-dean-brown.github.io/lifechoices_api"

fetch(api_url)
  .then((response) => {
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`)
    }
    return response.json()
  })

  .then((data) => {
    const books = Array.isArray(data.books) ? data.books : []
    const fantasyBooks = books.filter(
      (book) => book.genre && book.genre.toLowerCase() === "fantasy"
    )

    const sortedBooks = [...books].sort(
      (a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0)
    )

    const firstPre1950Book = books.find(
      (book) => Number(book.year) < 1950
    )

    console.log("All books:", data.books)
    console.log("Fantasy books:", fantasyBooks)
    console.log("All books sorted by rating:", sortedBooks)
    console.log("First book published before 1950:", firstPre1950Book)
  })

  .catch((error) => {
    console.error("Could not load books right now. Please try again later.", error.message)
  })

// TODO: Fetch the authors and add an authorName property to each book using its authorId
async function authorsAndAuthorNames() {
  try {
    const [response] = await Promise.all([
      fetch(api_url),
    ])

    if (!response.ok) {
      throw new Error(`Authors request failed (HTTP ${response.status}`)
    }

    const payload = await response.json()
    const authors = Array.isArray(payload.authors) ? payload.authors : []
    const books = Array.isArray(payload.books) ? payload.books : []

    const authorNameById = new Map()
    for (const author of authors) {
      authorNameById.set(author.id, author.name)
    }

    const booksWithAuthorName = books.map((book) => {
      const matchedName = authorNameById.get(book.authorId)
      return {
        ...book,
        authorName: matchedName ?? "Unknown Author",
      }
    })

    console.log("Authors:", authors)
    console.log("Books with authorName:", booksWithAuthorName)

    return { authors, books: booksWithAuthorName }
  }
  
  catch (error) {
    console.error("Sorry, we ran into a problem loading authors and members. Please try again.", error.message)
  }
}

authorsAndAuthorNames()

// TODO: Fetch a single author by id (/authors/6) and use filter() on the books to list the titles they wrote
async function getAuthorAndBooks(authorId = 6) {
  try {
    const baseResponse = await fetch(api_url)
    if (!baseResponse.ok) {
      throw new Error(`Dataset request failed (HTTP ${baseResponse.status})`)
    }

    const payload = await baseResponse.json()
    const books = Array.isArray(payload.books) ? payload.books : []
    const allAuthors = Array.isArray(payload.authors) ? payload.authors : []

    let author = null

    try {
      const authorResponse = await fetch(`${api_url}/authors/${authorId}`)
      if (authorResponse.ok) {
        const authorData = await authorResponse.json()
        author = Array.isArray(authorData)
          ? authorData.find((a) => String(a.id) === String(authorId))
          : authorData
      }
    } 
    
    catch (endpointError) {
      fallbackUsed = true
      console.warn(`Direct /authors/${authorId} request failed; using main dataset fallback:`, endpointError.message)
    }

    if (!author) {
      author = allAuthors.find((a) => String(a.id) === String(authorId)) ?? null
    }

    if (!author) {
      console.log(`Author with id ${authorId} not found.`)
      return { author: null, titles: [] }
    }

    const authoredBooks = books.filter(
      (book) => String(book.authorId) === String(author.id)
    )
    const titles = authoredBooks.map((book) => book.title)

    console.log(`Author (${authorId}):`, author)
    console.log(`Titles written by ${author.name}:`, titles)

    return { author, titles }
  } catch (error) {
    console.error("Could not load author and books:", error.message)
  }
}

getAuthorAndBooks(6)

// TODO: Fetch the loans for one member using a query string (/loans?memberId=1) and log how many books they have borrowed
async function getMemberLoans(memberId = 1) {
  try {
    let memberLoans = []

    try {
      const loansResponse = await fetch(`${api_url}/loans?memberId=${encodeURIComponent(memberId)}`)
      if (loansResponse.ok) {
        const loansData = await loansResponse.json()
        const rawLoans = Array.isArray(loansData)
          ? loansData
          : Array.isArray(loansData.loans)
            ? loansData.loans
            : []

        memberLoans = rawLoans.filter(
          (loan) => String(loan.memberId) === String(memberId)
        )
      }
    } 
    
    catch (queryError) {
      fallbackUsed = true
      console.warn(
        `Direct /loans?memberId=${memberId} request failed; using main dataset fallback:`,
        queryError.message
      )
    }

    if (memberLoans.length === 0) {
      const baseResponse = await fetch(api_url)
      if (!baseResponse.ok) {
        throw new Error(`Dataset request failed (HTTP ${baseResponse.status})`)
      }

      const payload = await baseResponse.json()
      const allLoans = Array.isArray(payload.loans) ? payload.loans : []
      memberLoans = allLoans.filter(
        (loan) => String(loan.memberId) === String(memberId)
      )
    }

    const borrowedCount = memberLoans.length

    console.log(`Loans for member ${memberId}:`, memberLoans)
    console.log(`Member ${memberId} has borrowed ${borrowedCount} book(s).`)

    return { loans: memberLoans, borrowedCount }
  } catch (error) {
    console.error("Could not load member loans:", error.message)
  }
}

getMemberLoans(1)