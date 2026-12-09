export const BASE_URL = 'http://localhost:8080/books';

async function throwError(res, fallbackMessage) {
    let message = fallbackMessage;

    try{
        const data = await res.json();
        if (data.message) message = data.message;
    } catch {
        // 응답 본문 비어있으면 기본 문구 사용
    }
    const err = new Error(message);
    err.status = res.status;
    throw err;
}

// 내가 남긴 별점
export async function getMyRating(bookId) {
    const res = await fetch(`${BASE_URL}/${bookId}/rating/me`, {
        credentials: 'include'
    });
    if (!res.ok) await throwError(res, '내 별점을 불러오지 못했습니다.');
    const data = await res.json();
    return data.myScore;
}

// 별점 등록/수정
export async function rateBook(bookId, score) {
    const res = await fetch(`${BASE_URL}/${bookId}/rating`, {
        method:'PUT',
        credentials:'include',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify( { score })
    });
    if (!res.ok) await throwError(res, '별점을 저장하지 못했습니다.');
    return res.json();
}

// 내 별점 취소
export async function cancelRating(bookId) {
    const res = await fetch(`${BASE_URL}/${bookId}/rating`, {
        method:'DELETE',
        credentials:'include',
    });
    if (!res.ok) await throwError(res, '별점을 취소하지 못했습니다.');
    return res.json();     // handleChange에서 별점 취소 후 결과를 쓰기 때문에 return 값 필요
}