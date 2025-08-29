import React from "react"
import { useState , useCallback} from "react"
import  {useDropzone} from  'react-dropzone'
import ExcelJS from 'exceljs'
import * as XLSX from "xlsx"

const  FileDropZone =() =>{
    const [list_of_excels, setList_of_excels] = useState([]);
    const [list_of_excel_titles, setList_of_excel_titles] = useState([]);
    // 0 for processing not started, -1  for processing, 1 for complete
    const [processing_complete, set_processing_complete] = useState(0);


    const [test_fileName,setTestFileName] = useState("");
    const  onDrop  =  useCallback (async (acceptedFiles)  => {
        const file  = acceptedFiles[0];
        if(acceptedFiles.length > 0 &&  file.name){
            if(file.name.split('.').pop()==='xls' || file.name.split('.').pop()==='xlsx'){
                
                appendANewFileToTheList(file);

            }else{
                alter('Please Upload an Excel File')
            }
        }
    },[]);
    const {getRootProps, getInputProps, isDragActive}=useDropzone({
        onDrop,
        accept: {
            "application/vnd.ms-excel": [".xls"], 
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"], 
            "application/*": [".xls", ".xlsx"],
        }
    });
    async function tempAcceptNewFile (e) {
        const file = e.target.files[0]
        setTestFileName(file.name);
        const data = await file.arrayBuffer();
        const workbook = XLSX.read(data);
        console.log(workbook)
    }
    function appendANewFileToTheList (item){
        // To clear the list.
        setList_of_excels(...list_of_excels, item);
    }
    async function  confirmAllExcelFile (){
        // Triggered by the button click
        // use the list of excels for processing
        const processed_columns = list_of_excel_titles.map(async (file)=>{
            const aoa = await readXlsxFile(file);
            const  [headers, ...data] = aoa;
            const idx = (h) => headers.indexOf(h);
            const wanted = ["Shaft PORT", "Shaft STBD"];
            const out = data.map(r => Object.fromEntries(
                wanted.map(h => [h, idx(h) >= 0 ? r[idx(h)] ?? null : null])
            ));

        })
        
        // add the Shaft PORT Shaft STBD to one  
    }
    async function clearAllUploadedFiles (){
        setList_of_excels([]);
    }
       
    return (
        <div className = 'file_drop_zone_container'>
            <div className = 'drop_zone'>
                <input type="file" id = "input_dom_element" onChange = {(e)=>tempAcceptNewFile(e)} placeholder="Drop File Here"></input>
                <p>{test_fileName}</p>
                <div
                    {...getRootProps({
                    className: "file_drop_zone_container",
                    style: {
                        padding: 16, border: "2px dashed #ccc", borderRadius: 12, textAlign: "center",
                    }
                    })}
                >
                    {/* Also set accept extensions on the input to improve the native file picker */}
                    <input {...getInputProps({ accept: ".xls,.xlsx" })} />
                    {isDragActive
                    ? <p>Drop the Excel file here…</p>
                    : <p>Drag & drop an .xls/.xlsx here, or click to select</p>}
                </div>

            </div>
            <div className  = "droped_file_display">

            </div>
            <div className =  "button_container">
                <button className ="button_clear_all" onClick={clearAllUploadedFiles}>Clear</button>
                <button className ="button_start_processing" onClick = {confirmAllExcelFile}>Process</button>
            </div>
        </div>
    )

} 
export default FileDropZone