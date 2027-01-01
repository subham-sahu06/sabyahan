/**
 * Who sits in which room. A place has a name, a room or both, and the people in it.
 * Names are written as on the website of the college. No phone numbers here.
 */
const GALLERIA = 'Galleria';
const EDC = 'EDC building';

export const PLACES = [
  {
    id: 'faculty',
    name: 'Faculty',
    text: 'School of Computer Science and Engineering',
    places: [
      {
        building: GALLERIA,
        room: '105',
        people: [
          { name: 'Prof. Ashutosh Parida' },
          { name: 'Prof. Asish Kumar Roy' },
          { name: 'Prof. Bhabani Prasad Mishra' },
          { name: 'Prof. Kiran Kumar Sahu' },
          { name: 'Prof. Nikita Patro' },
          { name: 'Prof. Ruchika Padhi' },
          { name: 'Prof. Saubhagya Ranjan Nath' },
          { name: 'Prof. Soumya Ranjan Mohapatra' },
          { name: 'Prof. Subhasree Parida' },
        ],
      },
      {
        building: GALLERIA,
        room: '106',
        people: [
          { name: 'Prof. Amaresh Kumar Mohanty' },
          { name: 'Prof. B. Ujalesh Subudhi' },
          { name: 'Dr. Debasish Padhy' },
          { name: 'Prof. Debendra Maharana' },
          { name: 'Prof. N. Tayaad Kumar Reddy' },
          { name: 'Prof. Nibedita Priyadarshini Mohapatra' },
          { name: 'Prof. Shubhasri Pradhan' },
          { name: 'Prof. Sobhana Behera' },
          { name: 'Prof. Subha Sandeep Samal' },
          { name: 'Dr. Sudhir Ranjan Pattanaik' },
          { name: 'Prof. Swetanjali Maharana' },
        ],
      },
      { building: GALLERIA, room: '407', people: [{ name: 'Dr. Bhabani Sankar Gouda' }] },
      {
        building: GALLERIA,
        room: '408',
        people: [
          { name: 'Prof. Subham Behera' },
          { name: 'Prof. Subham Sahu', role: 'Also in 410' },
          { name: 'Prof. Swatikanta Mishra' },
        ],
      },
    ],
  },
  {
    id: 'hod',
    name: 'HoD and MCA coordinator',
    places: [
      { building: GALLERIA, room: '306', people: [{ name: 'Dr. Brojo Kishore Mishra', role: 'HoD, School of Computer Science and Engineering' }] },
      { building: GALLERIA, room: '312', people: [{ name: 'Dr. Sunil Kumar Nahak', role: 'MCA course coordinator, Computer Science and Engineering' }] },
    ],
  },
  {
    id: 'it',
    name: 'IT office',
    // On a laptop these two groups share a row as long as they fill it.
    beside: 'hod',
    places: [
      { building: GALLERIA, room: '412', people: [{ name: 'Ajay Kumar Kedia', role: 'Director of IT Infrastructure and Services' }] },
    ],
  },
  {
    id: 'coordinators',
    name: 'Batch coordinators',
    places: [
      { building: GALLERIA, room: '305', people: [{ name: 'Prof. Ashish Kumar Dass', role: '1st year batch coordinator, Assistant Professor' }] },
      { building: GALLERIA, room: '405', people: [{ name: 'Prof. Rabindra Kumar Shial', role: '2nd year batch coordinator, Associate Professor' }] },
      { building: GALLERIA, room: '307', people: [{ name: 'Dr. Santosh Kumar Kar', role: '4th year batch coordinator, Senior Assistant Professor' }] },
    ],
  },
  {
    id: 'placement',
    name: 'Career development and placement',
    places: [
      {
        building: GALLERIA,
        room: '212',
        people: [
          { name: 'Jagan Mohan Mahapatro', role: 'Manager, Career Development and Placement' },
          { name: 'Abinash Panigrahy', role: 'Placement Officer' },
        ],
      },
      { name: 'Career Development Cell', people: [{ name: 'Rajiv Lochan Padhi', role: 'Manager, Career Development' }] },
    ],
  },
  {
    id: 'offices',
    name: 'NCC, media and public relations',
    places: [
      {
        building: EDC,
        room: '204',
        people: [
          { name: 'Prof. Alok Patra', role: 'CTO, Naval NCC. Assistant Professor, Mechanical Engineering' },
          { name: 'Pabitra Kumar Gouda', role: 'NCC Instructor, Chief Petty Officer (Ex-Navy)' },
        ],
      },
      { building: EDC, room: '203', name: 'Media Center', text: 'An initiative by the NIST PR Cell' },
      { building: EDC, room: '202', people: [{ name: 'Pitambar Sahu', role: 'Digital Marketing Manager, Public Relations Office' }] },
    ],
  },
  {
    id: 'halls',
    name: 'Halls and rooms',
    places: [
      { building: GALLERIA, room: '2nd floor', name: 'Galaxy Auditorium' },
      { building: GALLERIA, room: '210', name: 'Jupiter Conference Center' },
      { building: GALLERIA, room: '209', name: 'Hospitality Room' },
    ],
  },
];

/** Only the places that fit all the words. A place that fits by its room or its name keeps everybody in it. */
export function findPlaces(text) {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return PLACES;
  const fits = (...parts) => {
    const line = parts.filter(Boolean).join(' ').toLowerCase();
    return words.every((word) => line.includes(word));
  };
  return PLACES.map((group) => ({
    ...group,
    places: group.places.flatMap((place) => {
      if (fits(place.name, place.building, place.room, place.room && `gal ${place.room}`)) return [place];
      const people = (place.people ?? []).filter(({ name, role }) => fits(name, role, place.building, place.room));
      return people.length ? [{ ...place, people }] : [];
    }),
  })).filter(({ places }) => places.length);
}
