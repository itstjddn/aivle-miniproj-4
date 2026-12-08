// Spring Boot(도서 데이터) 통신 함수 모음
// 서버 실행: IntelliJ에서 Spring Boot 실행

// 기존 json-server(3000)에서 Spring Boot(8080)로 변경
export const BASE_URL = 'http://localhost:8080/books';

// 목록 조회 - GET /books?sort=...
export async function getBooks(sort='latest') {
  const res = await fetch(`${BASE_URL}?sort=${sort}`);
  if (!res.ok) throw new Error('도서 목록을 불러오지 못했습니다.');
  return res.json();
}

// 상세 조회 - GET /books/:id
export async function getBook(id) {
  const res = await fetch(`${BASE_URL}/${id}`);
  if (!res.ok) throw new Error('도서 상세 정보를 불러오지 못했습니다.');
  return res.json();
}

// 신규 등록 - POST /books
export async function createBook(book) {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },

    // 등록일과 수정일은 Backend에서 자동 기록하므로 제목과 내용만 전달
    body: JSON.stringify({
      title: book.title,
      content: book.content,
    }),
  });
  if (!res.ok) throw new Error('도서 등록에 실패했습니다.');
  return res.json();
}

// 수정 - PATCH /books/:id
export async function updateBook(id, fields) {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },

    // 수정일은 Backend에서 자동 갱신하므로 수정할 필드만 전달
    body: JSON.stringify(fields),
  });
  if (!res.ok) throw new Error('도서 수정에 실패했습니다.');
  return res.json();
}

// 삭제 - DELETE /books/:id
export async function deleteBook(id) {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: 'DELETE',
    credentials: 'include'
  });
  if (!res.ok) throw new Error('도서 삭제에 실패했습니다.');

  // 교안 기준 204 No Content 응답이므로 JSON 파싱 없이 종료
  return;
}