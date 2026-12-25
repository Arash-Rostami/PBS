export const MAX_MESSAGE_CHARS = 4000;

export const findOptionById = (list, id) => list.find((item) => item.id === id) || list[0];
