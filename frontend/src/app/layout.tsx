import './globals.css';
import type {Metadata} from 'next';
export const metadata:Metadata={title:'Sentinel Training Portal',description:'Security training and compliance management'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>;}
